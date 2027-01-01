import journal from "../ha/journal.mjs";
import stable from "./stable.mjs";
import { uptime } from "node:os";
import * as fs from "node:fs";
import { isIPv4 } from "node:net";
import enforce from "../backend/enforcing.mjs";
import checkPath from "../sops/path.mjs";
import policy from "../transition/policy.mjs";
import routingPolicy from "../routing/policy.mjs";
import wanPolicy from "../wan/policy.mjs";
import plan from "../wan/plan.mjs";

function requireReady(value) {
  if (!value) throw new Error();
}

export default async function election(
  args,
  {
    write,
    run,
    io = fs,
    runtime = io,
    clock = uptime,
    uid = process.getuid(),
    check = enforce,
    load = policy,
    wan = wanPolicy,
    routing = routingPolicy,
  },
) {
  const [name] = args;
  if (args.length !== 1 || !/^[a-z][a-z0-9-]{0,31}$/u.test(name)) {
    write("Use core-cli election <group>.");
    return 2;
  }
  const tracker = name + "." + process.ppid;
  let stage = "identity";
  try {
    requireReady(uid === 0);
    check("election");
    const group = load(io, name);
    const path = "/etc/eliware/core/election-" + name + ".json";
    checkPath(io, path, true);
    const { machineId, source, authorization, stableSeconds, ...other } = JSON.parse(
      io.readFileSync(path, "utf8"),
    );
    requireReady(
      !Object.keys(other).length &&
        ["existing", "replacement-isolated"].includes(authorization) &&
        /^[a-f0-9]{32}$/u.test(machineId) &&
        machineId === io.readFileSync("/etc/machine-id", "utf8").trim() &&
        isIPv4(source),
    );
    requireReady(Number.isInteger(stableSeconds) && stableSeconds >= 1 && stableSeconds <= 300);
    const state = "/run/core-transition-" + name + ".json";
    if (checkPath(io, state)) requireReady(!JSON.parse(io.readFileSync(state, "utf8")).hold);
    const command = async (file, ...params) =>
      (
        await run(file, params, {
          timeout: 1200,
          killSignal: "SIGKILL",
          env: { PATH: "/usr/sbin:/usr/bin", LC_ALL: "C" },
        })
      ).stdout.trim();
    const ip = async (...params) => JSON.parse(await command("/usr/sbin/ip", "-j", ...params));
    stage = "interfaces";
    const links = await ip("-d", "address", "show");
    const ready = (device) => {
      const link = links.find((item) => item.ifname === device);
      requireReady(link.flags.includes("UP") && link.flags.includes("LOWER_UP"));
      return link;
    };
    requireReady(
      ready(group.lan).addr_info.some((info) => info.local === source) &&
        !group.bindings.some(([, address]) => address === source),
    );
    requireReady((await command("/usr/sbin/sysctl", "-n", "net.ipv4.ip_forward")) === "1");
    if (group.bindings.some(([device]) => device === group.wan) || group.route) {
      stage = "upstream";
      ready(group.wan);
      const config = wan(io);
      requireReady(
        config.device === group.wan &&
          plan(config, await ip("-4", "route", "show", "table", "main", "exact", "default")) ===
            "healthy",
      );
    }
    if (group.route) {
      stage = "routing";
      const config = routing(io);
      requireReady(config.group === name);
      const summary = JSON.parse(
        await command("/usr/bin/vtysh", "-d", "bgpd", "-c", "show bgp ipv4 unicast summary json"),
      );
      const upstream = config.peers.filter((item) => item.address !== config.via);
      requireReady(config.peers.every((item) => Object.hasOwn(summary.peers, item.address)));
      requireReady(
        !upstream.length ||
          upstream.some((item) => summary.peers[item.address].state === "Established"),
      );
      stage = "tunnel";
      requireReady(
        links.some((link) => link.ifname === "wg0" && link.linkinfo.info_kind === "wireguard"),
      );
      await command("/usr/bin/systemctl", "is-active", "wg-quick@wg0.service");
      const peers = await command("/usr/bin/wg", "show", "wg0", "allowed-ips");
      requireReady(
        peers.split("\n").filter((row) => row.split(/\s+/u).slice(1).includes(group.route))
          .length === 1,
      );
    }
    const signature = JSON.stringify([group, source, stableSeconds, authorization]);
    if (!stable(runtime, tracker, stableSeconds, signature, Math.floor(clock() * 1000))) return 1;
    if (journal(io).phase === "held") return 1;
    return 0;
  } catch {
    if (uid === 0) runtime.rmSync("/run/core-election-" + tracker + ".json", { force: true });
    write("Core cannot confirm election readiness for " + stage + ".");
    return 1;
  }
}
