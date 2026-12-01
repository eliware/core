import classifyMetricType from "../metrics/metric-types.mjs";

export default function validateMetricDefinition(metric) {
  if (!metric || typeof metric !== "object" || Array.isArray(metric)) return false;
  const metricCategory = classifyMetricType(metric.type);
  if (!metricCategory) return false;
  if (metric.type === "vrrp")
    return (
      Object.keys(metric).every((key) => ["type", "path", "pidPath"].includes(key)) &&
      [metric.path, metric.pidPath].every(
        (path) =>
          path === undefined ||
          (typeof path === "string" && path.startsWith("/") && !/[\r\n]/u.test(path)),
      )
    );
  if (metricCategory === "router" || ["ntp", "firewall", "wireguard-peers"].includes(metric.type))
    return Object.keys(metric).length === 1;
  if (metric.type === "haproxy")
    return (
      Object.keys(metric).every((key) => ["type", "socketPath"].includes(key)) &&
      typeof metric.socketPath === "string" &&
      metric.socketPath.startsWith("/") &&
      !/[\r\n]/u.test(metric.socketPath)
    );
  if (metric.type === "dhcp-leases")
    return (
      Object.keys(metric).every((key) => ["type", "format", "path"].includes(key)) &&
      ["isc", "dnsmasq", "kea-csv"].includes(metric.format) &&
      typeof metric.path === "string" &&
      metric.path.startsWith("/") &&
      !/[\r\n]/u.test(metric.path)
    );
  return (
    ["dns-cache", "dns-zones"].includes(metric.type) &&
    Object.keys(metric).every((key) => ["type", "path"].includes(key)) &&
    typeof metric.path === "string" &&
    metric.path.startsWith("/") &&
    !/[\r\n]/u.test(metric.path)
  );
}
