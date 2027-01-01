export default function forward({ bindings, client, probe, route, lan, via }, run, now) {
  const ip = (...args) => JSON.parse(run("/usr/sbin/ip", "-j", ...args));
  const result = { owner: false, ready: false, path: "missing" };
  try {
    const links = ip("address", "show");
    const count = bindings.filter(([device, address]) =>
      links.some(
        (link) =>
          link.ifname === device &&
          link.flags.includes("UP") &&
          link.addr_info.some((info) => info.local === address),
      ),
    ).length;
    result.owner = count === bindings.length;
    result.standby = count === 0;
    const [out] = ip("-4", "route", "get", probe, "from", client, "iif", lan);
    if (!result.owner) {
      if (!count && via && out.dev === lan && out.gateway === via) result.path = "peer";
      return result;
    }
    if (out.dev !== "wg0" || out.gateway) return result;
    const routes = ip("-4", "route", "show", "table", "main", "exact", route);
    if (routes.length !== 1 || routes[0].dev !== "wg0" || routes[0].gateway) return result;
    if (run("/usr/sbin/sysctl", "-n", "net.ipv4.ip_forward") !== "1") return result;
    result.path = "tunnel";
    const [back] = ip("-4", "route", "get", client, "from", probe, "iif", "wg0");
    if (back.dev !== lan || back.gateway) return result;
    run(
      "/usr/sbin/ping",
      "-n",
      "-c",
      "1",
      "-W",
      "1",
      "-I",
      "wg0",
      "-I",
      bindings.find(([dev]) => dev === lan)[1],
      probe,
    );
    const wg = (field) =>
      run("/usr/bin/wg", "show", "wg0", field)
        .split("\n")
        .map((line) => line.split(/\s+/u));
    const matches = wg("allowed-ips").filter((row) => row.slice(1).includes(route));
    if (matches.length !== 1) return result;
    const key = matches[0][0];
    const stamp = new Map(wg("latest-handshakes")).get(key);
    const age = now() - Number(stamp) * 1000;
    result.ready =
      age >= 0 &&
      age <= 180000 &&
      run("/usr/bin/systemctl", "is-active", "keepalived.service") === "active";
  } catch {
    result.ready = false;
  }
  return result;
}
