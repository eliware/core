import { createHash } from "node:crypto";
import { uptime } from "node:os";
import route from "../wan/route.mjs";
import routing from "../routing/command.mjs";
import checkPath from "../sops/path.mjs";
import journal from "./journal.mjs";

function fresh(io, id, pid, clock) {
  try {
    const path = "/run/core-election-" + id + "." + pid + ".json";
    checkPath(io, path, true);
    const { signature, since, last } = JSON.parse(io.readFileSync(path, "utf8"));
    const seconds = JSON.parse(signature)[2];
    const age = clock() * 1000 - last;
    return (
      Number.isInteger(seconds) &&
      seconds > 0 &&
      age >= 0 &&
      age <= 5000 &&
      last - since >= seconds * 1000
    );
  } catch {
    return false;
  }
}
export default async function status(
  config,
  { io, run, clock = uptime, wan = route, tunnel = routing },
) {
  const { router, peer, groups, interfaces, services } = config;
  const pid = io.readFileSync("/run/vrrp.pid", "utf8").trim();
  if (!/^[1-9]\d*$/u.test(pid)) throw new Error();
  const command = async (file, args) =>
    (
      await run(file, args, {
        timeout: 3000,
        killSignal: "SIGKILL",
        env: { PATH: "/usr/sbin:/usr/bin", LC_ALL: "C" },
      })
    ).stdout.trim();
  const links = JSON.parse(await command("/usr/sbin/ip", ["-j", "-4", "address", "show"]));
  const observed = groups.map(({ id, members }) => {
    const misplaced = members.some(([role, address]) =>
      links.some(
        (link) =>
          link.ifname !== interfaces[role] && link.addr_info.some((info) => info.local === address),
      ),
    );
    const count = members.filter(([role, address]) =>
      links.some(
        (link) =>
          link.ifname === interfaces[role] && link.addr_info.some((info) => info.local === address),
      ),
    ).length;
    return {
      id,
      owner: misplaced
        ? "conflict"
        : count === 0
          ? "none"
          : count === members.length
            ? "all"
            : "partial",
      ready: fresh(io, id, pid, clock),
    };
  });
  const failures = [];
  const units = services.filter((unit) => !["core.service", "rsyslog.service"].includes(unit));
  for (const unit of units) {
    if (unit === "kea-dhcp4-wan.service" && !observed.every((group) => group.owner === "all"))
      continue;
    try {
      await command("/usr/bin/systemctl", ["is-active", "--quiet", unit]);
    } catch {
      failures.push(unit);
    }
  }
  const write = () => {};
  if ((await wan(["check"], { run, write, io })) !== 0) failures.push("default-route");
  if (
    groups.some((group, i) => group.route && observed[i].owner === "all") &&
    tunnel(["check"], { io, write }) !== 0
  )
    failures.push("tunnel-forwarding");
  const fingerprint = createHash("sha256")
    .update(
      JSON.stringify([
        groups.map(({ id, members, route }) => [id, members.toSorted(), route]).sort(),
        units,
      ]),
    )
    .digest("hex");
  return {
    version: 1,
    router,
    peer,
    fingerprint,
    groups: observed,
    failures,
    phase: journal(io).phase,
    time: Date.now(),
  };
}
