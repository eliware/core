import destination from "../../sops/destination.mjs";
import { uptime } from "node:os";
import policy from "../../transition/policy.mjs";
import journal from "../../ha/journal.mjs";
import fresh from "../../ha/fresh.mjs";
import checkPath from "../../sops/path.mjs";
import events from "./events.mjs";

function read(io, path) {
  try {
    checkPath(io, path, path !== "/run/vrrp.pid");
    return JSON.parse(io.readFileSync(path, "utf8"));
  } catch {
    return null;
  }
}

export default function groups(io, now, load = policy, clock = uptime) {
  const base = "/etc/eliware/core/";
  const secret = read(io, base + "secret-state.json");
  const secretState =
    secret === null ? "unavailable" : secret.complete === true ? "validated" : "incomplete";
  const files = read(io, base + "secret-policy.json")?.files;
  const secretsAvailable =
    Array.isArray(files) &&
    files.length > 0 &&
    files.every((name) => destination(name) && io.existsSync(destination(name)));
  const recent = [];
  const result = { secretState, secretsAvailable, maintenance: "unknown", groups: [], recent };
  try {
    const config = load(io, null);
    result.maintenance = journal(io).phase;
    const pid = String(read(io, "/run/vrrp.pid"));
    const observations = read(io, base + "probe-times.json");
    const probes = Array.isArray(observations) ? observations.slice(-100) : [];
    for (const { id } of config.groups.slice(0, 32)) {
      const state = read(io, "/run/core-transition-" + id + ".json");
      const sync = state?.replication?.lastReceive;
      const syncAgeMs = Number.isSafeInteger(sync) && sync <= now ? now - sync : null;
      const ready =
        state?.hold !== true &&
        result.maintenance === "normal" &&
        /^[1-9]\d*$/u.test(pid) &&
        fresh(io, id, pid, clock);
      result.groups.push({
        id,
        ready,
        role: [
          "active",
          "standby",
          "degraded",
          "fault",
          "maintenance",
          "promoting",
          "demoting",
        ].includes(state?.state)
          ? state.state
          : "unknown",
        checkedAt: Number.isSafeInteger(state?.timestamp) ? state.timestamp : null,
        syncAgeMs,
        replication:
          syncAgeMs === null
            ? "unknown"
            : syncAgeMs <= 30000 && state.replication.ready === true
              ? "ready"
              : "degraded",
      });
      recent.push(...events(id, read(io, base + "events-" + id + ".json"), probes, now));
    }
  } catch {
    result.incomplete = true;
  }
  result.recent = recent.sort((a, b) => b.finishedAt - a.finishedAt).slice(0, 20);
  return result;
}
