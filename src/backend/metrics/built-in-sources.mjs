export default [
  ["interfaces", "Interfaces"],
  ["routes", "Routing table"],
  ["arp", "ARP table"],
  ["frr", "FRR"],
  ["vrrp", "VRRP"],
  ["firewall", "Firewall rules"],
  ["wireguard-peers", "WireGuard peers"],
  ["ntp", "Time synchronization"],
].map(([type, name]) => ({ component: { id: type, name }, metric: { type } }));
