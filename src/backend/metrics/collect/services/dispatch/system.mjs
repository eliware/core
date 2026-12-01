import collectHaproxy from "../haproxy.mjs";
import collectNtp from "../ntp.mjs";
import collectFirewall from "../firewall/collector.mjs";

export default function dispatchSystemMetric(metric, options) {
  if (metric.type === "haproxy") return collectHaproxy(metric, options);
  if (metric.type === "ntp") return collectNtp(options);
  if (metric.type === "firewall") return collectFirewall(options);
  return undefined;
}
