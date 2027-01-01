export default function edge(prefix, active, changed, { command, step, owns }) {
  const ip = (...args) => command("/usr/sbin/ip", ...args);
  const system = (...args) => command("/usr/bin/systemctl", ...args);
  const tunnel = "wg-quick@wg0.service";
  const link = () => {
    const device = JSON.parse(ip("-j", "-d", "link", "show")).find((item) => item.ifname === "wg0");
    if (!device) return false;
    if (device.linkinfo.info_kind !== "wireguard") throw new Error();
    return device.flags.includes("UP");
  };
  const routed = () => {
    const routes = JSON.parse(ip("-j", "-4", "route", "show", "table", "main", "exact", prefix));
    if (!routes.length) return false;
    if (
      routes.length !== 1 ||
      routes[0].dev !== "wg0" ||
      routes[0].gateway ||
      routes[0].dst !== prefix
    )
      throw new Error();
    return true;
  };
  const lower = () => {
    if (link()) ip("link", "set", "dev", "wg0", "down");
    if (routed()) ip("-4", "route", "del", prefix, "dev", "wg0");
    if (link() || routed()) throw new Error();
  };
  const track = () => {
    system("is-active", "conntrackd.service");
    for (const flag of active ? ["-c", "-f", "-R", "-B"] : ["-t", "-n"]) {
      if (active && !owns()) throw new Error();
      command("/usr/sbin/conntrackd", "-C", "/etc/conntrackd/conntrackd.conf", flag);
    }
    command("/usr/sbin/conntrackd", "-s");
  };
  if (!active) {
    step("withdraw", lower);
    if (changed) step("conntrack", track);
    return;
  }
  if (changed) step("conntrack", track);
  step("tunnel", () => {
    if (!owns()) throw new Error();
    const up = link();
    routed();
    try {
      if (!up) {
        system("start", tunnel);
        if (!owns()) throw new Error();
        if (!link()) ip("link", "set", "dev", "wg0", "up");
      }
      system("is-active", tunnel);
      if (!routed()) ip("-4", "route", "add", prefix, "dev", "wg0");
      if (!link() || !routed() || !owns()) throw new Error();
    } catch {
      if (!up || !owns()) step("rollback", lower);
      throw new Error();
    }
  });
}
