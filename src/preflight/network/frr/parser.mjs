export default function parseFrrConfiguration(text) {
  const statements = [];
  let bgp = false;
  let addressFamily = false;
  let routerIdPresent = false;
  const neighbors = new Set();

  for (const [index, line] of text.split(/\r?\n/u).entries()) {
    const value = line.trim();
    if (!value || value === "!") continue;
    let statement;
    const router = value.match(/^router bgp\s+(\d+)$/u);
    if (router) {
      statement = { type: "router", asn: router[1], duplicate: bgp };
      bgp = true;
      addressFamily = false;
    } else if (value === "address-family ipv4 unicast") {
      statement = { type: "address-family" };
      addressFamily = true;
    } else if (value === "exit-address-family") {
      statement = { type: "exit-address-family" };
      addressFamily = false;
    } else if (/^bgp router-id\s+/u.test(value)) {
      statement = { type: "router-id", address: value.split(/\s+/u).at(-1) };
      routerIdPresent = true;
    } else if (value.startsWith("neighbor ")) {
      const neighbor = value.match(
        /^neighbor\s+(\S+)\s+(remote-as|description|bfd|activate|weight)\b(?:\s+(\S+))?/u,
      );
      statement = {
        type: "neighbor",
        address: neighbor?.[1],
        command: neighbor?.[2],
        value: neighbor?.[3],
        addressFamily,
      };
      if (neighbor) neighbors.add(neighbor[1]);
    } else if (/^network\s+/u.test(value)) statement = { type: "network", value };
    else if (
      /^(?:frr defaults \S+|hostname \S+|service integrated-vtysh-config|bfd|peer \S+|no shutdown|no bgp ebgp-requires-policy)$/u.test(
        value,
      )
    )
      statement = { type: "supported" };
    else statement = { type: "unknown" };
    statements.push({ ...statement, line: index + 1 });
  }
  return { statements, bgp, routerIdPresent, neighborCount: neighbors.size };
}
