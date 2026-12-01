import collectLeases from "../leases.mjs";
import collectWireGuard from "../wireguard.mjs";

export default function dispatchNetworkMetric(metric, options) {
  if (metric.type === "dhcp-leases") return collectLeases(metric, options);
  if (metric.type === "wireguard-peers") return collectWireGuard(options);
  return undefined;
}
