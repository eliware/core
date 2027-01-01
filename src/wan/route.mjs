import audit from "../backend/audit.mjs";
import enforce from "../backend/enforcing.mjs";
import policy from "./policy.mjs";
import plan from "./plan.mjs";

export default async function route(
  args,
  { run, write, load = policy, uid = process.getuid(), check = enforce },
) {
  const [mode] = args;
  if (args.length !== 1 || !["check", "repair"].includes(mode)) {
    write("Use core-cli route check or core-cli route repair.");
    return 2;
  }
  const repair = mode === "repair";
  const command = async (tool, args) =>
    (
      await run(tool, args, { timeout: 5000, env: { PATH: "/usr/sbin:/usr/bin", LC_ALL: "C" } })
    ).stdout.trim();
  const ip = (...args) => command("/usr/sbin/ip", args);
  const nm = (field, ...args) => command("/usr/bin/nmcli", ["-g", field, ...args]);
  try {
    const config = load();
    const { device, gateway, metric } = config;
    const uuid = await nm("GENERAL.CON-UUID", "device", "show", device);
    if (!/^[0-9a-f-]{36}$/u.test(uuid)) throw new Error();
    const profile = await nm("ipv4.routes", "connection", "show", "--active", "uuid", uuid);
    if (profile !== "0.0.0.0/0 " + gateway + " " + metric + " onlink=true") throw new Error();
    const inspect = async () => {
      const [link] = JSON.parse(await ip("-j", "link", "show", "dev", device));
      if (!link.flags.includes("UP") || !link.flags.includes("LOWER_UP")) throw new Error();
      const routes = JSON.parse(
        await ip("-j", "-4", "route", "show", "table", "main", "exact", "default"),
      );
      return plan(config, routes);
    };
    const action = await inspect();
    if (action === "healthy") {
      if (!repair) write("The WAN default route is healthy.");
      return 0;
    }
    if (!repair || !["add", "change"].includes(action)) {
      write(
        action === "conflict"
          ? "The WAN default route conflicts with policy."
          : "The WAN default route differs from policy.",
      );
      return 1;
    }
    if (uid !== 0) throw new Error();
    check("route");
    if ((await inspect()) !== action) throw new Error();
    await ip(
      "-4",
      "route",
      action,
      "default",
      "via",
      gateway,
      "dev",
      device,
      "proto",
      "static",
      "metric",
      String(metric),
      "onlink",
    );
    if ((await inspect()) !== "healthy") throw new Error();
    audit("local", "route", "wan", "corrected");
    return 0;
  } catch {
    if (repair) audit("local", "route", "wan", "failed");
    write("Core could not verify the WAN profile, link or default route.");
    return 1;
  }
}
