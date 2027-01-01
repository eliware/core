import * as fs from "node:fs";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import enforce from "../backend/enforcing.mjs";
import checkPath from "../sops/path.mjs";
import policy from "./policy.mjs";
import forward from "./forward.mjs";
import bgp from "./bgp.mjs";

export default function routing(
  args,
  {
    write,
    exec = execFileSync,
    uid = process.getuid(),
    io = fs,
    check = enforce,
    load = policy,
    now = Date.now,
  },
) {
  const [mode] = args;
  if (args.length !== 1 || !["check", "reconcile", "withdraw"].includes(mode)) {
    write("Use core-cli routing check, reconcile or withdraw.");
    return 2;
  }
  const change = mode === "reconcile";
  try {
    if (uid !== 0) throw new Error();
    check("routing");
    const config = load(io);
    const base = "/run/core-routing-" + config.group;
    const path = base + ".json";
    checkPath(io, base + ".lock");
    const fd = io.openSync(base + ".lock", "a", 0o600);
    try {
      const run = (file, ...params) =>
        exec(file, params, {
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe", fd],
          timeout: 2500,
          killSignal: "SIGKILL",
          env: { PATH: "/usr/sbin:/usr/bin", LC_ALL: "C" },
        }).trim();
      run("/usr/bin/flock", "-n", "3");
      const gate = bgp(config, run);
      const exists = checkPath(io, path);
      if (mode === "withdraw") {
        if (gate.enabled) gate.set(false);
        if (exists) io.unlinkSync(path);
        write("The tunnel export rule blocks the managed prefix.");
        return 0;
      }
      const prior = exists ? JSON.parse(io.readFileSync(path, "utf8")) : {};
      const observation = forward(config, run, now);
      const { ready, owner, path: hop } = observation;
      const time = now();
      const same =
        prior.ready === ready &&
        prior.route === config.route &&
        time >= prior.time &&
        (ready ? time - prior.time <= 10000 : true);
      const since = same ? prior.since : time;
      let enabled = gate.enabled;
      if (change && enabled !== ready && (!owner || time - since >= 1000)) {
        if (!ready || forward(config, run, now).ready) {
          gate.set(ready);
          enabled = ready;
        }
      }
      let snapshot = { reports: [], known: false };
      try {
        snapshot = gate.read();
      } catch {}
      const { reports, known } = snapshot;
      const fallback = hop === "peer" && reports.some((report) => report.fallback);
      const expected = owner ? ready : observation.standby && (config.via === null || fallback);
      const converged =
        known &&
        enabled === ready &&
        reports.every(
          (report) =>
            report.session &&
            report.live &&
            report.received &&
            report.other &&
            report.advertised === ready,
        );
      const healthy = expected && converged;
      const pendingAt = prior.converged === false && same ? prior.pendingAt : time;
      const elapsed = now() - pendingAt;
      const state = {
        pendingAt,
        time,
        since,
        route: config.route,
        ...observation,
        enabled,
        converged,
        healthy,
        reports,
        pathChangedAt: prior.path === hop ? prior.pathChangedAt : time,
        pathChangeMs: prior.path && prior.path !== hop ? time - prior.time : prior.pathChangeMs,
        withdrawalMs:
          !ready && converged
            ? same
              ? (prior.withdrawalMs ?? elapsed)
              : now() - since
            : undefined,
        recoveryMs:
          ready && converged ? (same ? (prior.recoveryMs ?? elapsed) : now() - since) : undefined,
      };
      if (change) {
        const temp = base + "-" + randomUUID() + ".tmp";
        io.writeFileSync(temp, JSON.stringify(state), { flag: "wx", mode: 0o600 });
        io.renameSync(temp, path);
      }
      if (!change || prior.healthy !== healthy || prior.enabled !== enabled || prior.path !== hop) {
        const { route: _route, ...safe } = state;
        write(JSON.stringify(safe));
      }
      return healthy ? 0 : 1;
    } finally {
      io.closeSync(fd);
    }
  } catch {
    write("Core could not verify the routing policy, local path or FRR state.");
    return 1;
  }
}
