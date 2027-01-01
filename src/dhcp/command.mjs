import { isIPv4 } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import audit from "../backend/audit.mjs";
import enforce from "../backend/enforcing.mjs";

const unit = "kea-dhcp4-wan.service";

export default async function dhcp(
  args,
  { run, write, wait = delay, check = enforce, uid = process.getuid() },
) {
  const [mode, device, vip] = args;
  if (
    args.length !== 3 ||
    !["check", "reconcile"].includes(mode) ||
    !/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,14}$/u.test(device) ||
    !isIPv4(vip)
  ) {
    write("Use core-cli dhcp <check|reconcile> <WAN interface> <virtual IPv4 address>.");
    return 2;
  }
  const reconcile = mode === "reconcile";
  const command = async (tool, ...params) =>
    (
      await run(tool, params, { timeout: 5000, env: { PATH: "/usr/sbin:/usr/bin", LC_ALL: "C" } })
    ).stdout.trim();
  const system = (...params) => command("/usr/bin/systemctl", ...params, unit);
  const inspect = async () => {
    const [link] = JSON.parse(await command("/usr/sbin/ip", "-j", "addr", "show", "dev", device));
    const owner = link.flags.includes("UP") && link.addr_info.some(({ local }) => local === vip);
    const pid = await system("show", "--property=MainPID", "--value");
    if (!/^(0|[1-9]\d*)$/u.test(pid)) throw new Error();
    const rows = (await command("/usr/sbin/ss", "-4", "-Hlunp", "sport = :67")).split("\n");
    const sockets = rows.filter((row) => row.includes('"kea-dhcp4",pid=' + pid + ","));
    const matches = (row) => row.trim().split(/\s+/u)[3] === vip + ":67";
    if (!owner) {
      if (pid !== "0") return "stop";
      return rows.some(matches) ? "conflict" : "ready";
    }
    if (pid === "0") return rows.some(matches) ? "conflict" : "start";
    return sockets.length === 1 && matches(sockets[0]) ? "ready" : "invalid";
  };
  try {
    if (uid !== 0) throw new Error();
    if (reconcile) await wait(250);
    const action = await inspect();
    if (action === "ready") {
      if (!reconcile) write("The WAN DHCP service matches address ownership.");
      return 0;
    }
    if (!reconcile || !["start", "stop"].includes(action)) throw new Error();
    check("dhcp");
    if ((await inspect()) !== action) throw new Error();
    await system(action);
    for (let attempt = 0; attempt < 5; attempt++) {
      await wait(200);
      if ((await inspect()) === "ready") {
        audit("local", "dhcp", unit, action);
        return 0;
      }
    }
    throw new Error();
  } catch {
    if (reconcile) audit("local", "dhcp", unit, "failed");
    write("Core could not verify WAN DHCP ownership and sockets.");
    return 1;
  }
}
