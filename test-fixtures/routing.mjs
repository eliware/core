import fixture from "./credentials.mjs";
export default function setup() {
  const { fs, records } = fixture();
  const address = "192.0.2.2",
    route = "10.1.0.0/16",
    other = "203.0.113.1/32",
    received = "203.0.113.2/32";
  const peer = { address, bfd: true, advertise: [other], receive: { [received]: address } };
  const input = {
    group: "edge",
    client: "192.0.2.4",
    probe: "10.1.0.1",
    via: address,
    peers: [peer],
  };
  const group = {
    route,
    lan: "eth0",
    bindings: [["eth0", "192.0.2.9"]],
    frr: true,
    peer: "router-b",
  };
  const config = { ...input, ...group };
  const s = {
    fs,
    records,
    input,
    config,
    group,
    peer,
    route,
    address,
    time: 1700000000000,
    enabled: false,
    calls: [],
  };
  const exec = (file, args) => {
    const last = args.at(-1);
    s.calls.push(last);
    if (file.endsWith("ip")) {
      if (last === "show")
        return JSON.stringify([
          { ifname: "eth0", flags: ["UP"], addr_info: s.backup ? [] : [{ local: "192.0.2.9" }] },
        ]);
      if (last === route) return JSON.stringify(s.routes ?? [{ dev: "wg0" }]);
      if (last === "wg0") return JSON.stringify([s.back ?? { dev: "eth0" }]);
      return JSON.stringify([s.out ?? { dev: "wg0" }]);
    }
    if (file.endsWith("sysctl")) return s.forwarding ?? "1";
    if (file.endsWith("ping") && s.blocked) throw new Error();
    if (file.endsWith("systemctl")) return "active";
    if (last === "allowed-ips") return s.allowed ?? "key " + route;
    if (last === "latest-handshakes") return "key " + (s.stamp ?? Math.floor(s.time / 1000));
    if (last === "show running-config") {
      return [
        "neighbor " + address + " remote-as 65001",
        "neighbor " + address + " prefix-list CORE-TUNNEL out",
        "network " + route,
        s.enabled ? "ip prefix-list CORE-TUNNEL seq 5 permit " + route : "",
        "ip prefix-list CORE-TUNNEL seq 10 deny " + route,
        "ip prefix-list CORE-TUNNEL seq 20 permit any",
      ].join("\n");
    }
    if (args.includes("configure terminal")) s.enabled = !last.startsWith("no ");
    if (last.includes("summary"))
      return JSON.stringify({ peers: { [address]: { state: s.down ? "Idle" : "Established" } } });
    if (last.includes("bfd peers"))
      return JSON.stringify([{ peer: address, status: s.fault ? "down" : "up" }]);
    if (last.includes("advertised-routes"))
      return JSON.stringify({
        advertisedRoutes: { [other]: {}, ...(s.enabled ? { [route]: {} } : {}) },
      });
    if (last.includes("routes json")) {
      const paths = [{ valid: true, nexthops: [{ ip: address }] }];
      return JSON.stringify({ routes: { [received]: paths, [route]: paths } });
    }
    return "";
  };
  return Object.assign(s, { exec, run: (file, ...args) => exec(file, args), now: () => s.time });
}
