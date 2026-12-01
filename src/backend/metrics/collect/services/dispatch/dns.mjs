import collectDnsCache from "../dns/cache.mjs";
import collectDnsZones from "../dns/zones.mjs";

export default function dispatchDnsMetric(metric, options) {
  if (metric.type === "dns-cache") return collectDnsCache(metric, options);
  if (metric.type === "dns-zones") return collectDnsZones(metric, options);
  return undefined;
}
