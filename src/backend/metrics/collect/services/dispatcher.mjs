import dispatchDnsMetric from "./dispatch/dns.mjs";
import dispatchNetworkMetric from "./dispatch/network.mjs";
import dispatchSystemMetric from "./dispatch/system.mjs";

export default function dispatchServiceMetric(metric, options) {
  const result =
    dispatchDnsMetric(metric, options) ??
    dispatchNetworkMetric(metric, options) ??
    dispatchSystemMetric(metric, options);
  return result ?? Promise.reject(new Error("Unsupported service metric type"));
}
