import collectHaproxy from "./haproxy.mjs";
import collectLeases from "./leases.mjs";
import collectDnsCache from "./dns/cache.mjs";
import collectNtp from "./ntp.mjs";
import collectDnsZones from "./dns/zones.mjs";
import collectFirewall from "./firewall/collector.mjs";
import collectWireGuard from "./wireguard.mjs";

export default function dispatchServiceMetric(metric, options) {
  switch (metric.type) {
    case "haproxy":
      return collectHaproxy(metric, options);
    case "dhcp-leases":
      return collectLeases(metric, options);
    case "dns-cache":
      return collectDnsCache(metric, options);
    case "dns-zones":
      return collectDnsZones(metric, options);
    case "ntp":
      return collectNtp(options);
    case "firewall":
      return collectFirewall(options);
    case "wireguard-peers":
      return collectWireGuard(options);
    default:
      return Promise.reject(new Error("Unsupported service metric type"));
  }
}
