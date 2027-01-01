export default function bgp({ route, peers, via }, run) {
  const vty = (...commands) =>
    run("/usr/bin/vtysh", "-d", "bgpd", ...commands.flatMap((command) => ["-c", command]));
  const list = "ip prefix-list CORE-TUNNEL seq ";
  const permit = list + "5 permit " + route;
  const inspect = () => {
    const lines = vty("show running-config")
      .split("\n")
      .map((line) => line.trim());
    const neighbors = lines.filter((line) => /^neighbor \S+ remote-as /u.test(line));
    if (
      neighbors.length !== peers.length ||
      !peers.every((p) =>
        neighbors.some((line) => line.startsWith("neighbor " + p.address + " remote-as ")),
      )
    )
      throw new Error();
    const rules = lines.filter((line) => line.startsWith("ip prefix-list CORE-TUNNEL "));
    const enabled = rules.includes(permit);
    const expected = [list + "10 deny " + route, list + "20 permit any"];
    if (enabled) expected.unshift(permit);
    const references = lines.filter(
      (line) => line.includes("CORE-TUNNEL") && !rules.includes(line),
    );
    if (
      JSON.stringify(rules) !== JSON.stringify(expected) ||
      references.length !== peers.length ||
      !peers.every((peer) =>
        references.includes("neighbor " + peer.address + " prefix-list CORE-TUNNEL out"),
      ) ||
      !lines.includes("network " + route)
    )
      throw new Error();
    return enabled;
  };
  const enabled = inspect();
  const set = (value) => {
    if (inspect() !== enabled) throw new Error();
    vty("configure terminal", (value ? "" : "no ") + permit);
    if (inspect() !== value) throw new Error();
  };
  const read = () => {
    const show = (cmd) => JSON.parse(vty("show bgp ipv4 unicast " + cmd + " json"));
    const summary = show("summary").peers;
    const bfd = peers.some((peer) => peer.bfd)
      ? JSON.parse(run("/usr/bin/vtysh", "-d", "bfdd", "-c", "show bfd peers json"))
      : [];
    const reports = peers.map(({ address, bfd: required, receive, advertise }, index) => {
      const session = summary[address]?.state === "Established";
      const live = !required || bfd.some((row) => row.peer === address && row.status === "up");
      if (!session) return { index, session, live };
      const neighbor = "neighbors " + address + " ";
      const received = show(neighbor + "routes").routes;
      const sent = show(neighbor + "advertised-routes").advertisedRoutes;
      const learned = (prefix, hop) =>
        Object.hasOwn(received, prefix) &&
        received[prefix].some(
          (path) => path.valid && path.nexthops.some((next) => next.ip === hop),
        );
      return {
        index,
        session,
        live,
        received: Object.entries(receive).every(([prefix, hop]) => learned(prefix, hop)),
        other: advertise.every((prefix) => Object.hasOwn(sent, prefix)),
        advertised: Object.hasOwn(sent, route),
        fallback: address === via && learned(route, via),
      };
    });
    return { reports, known: Object.keys(summary).length === peers.length };
  };
  return { enabled, set, read };
}
