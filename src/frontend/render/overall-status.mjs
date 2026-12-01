export default function getOverallStatus(health, metrics = []) {
  if (health.status === "unhealthy" || metrics.some(({ status }) => status === "unhealthy"))
    return "unhealthy";
  if (metrics.some(({ status }) => status === "unavailable")) return "unavailable";
  if (metrics.some(({ status }) => status === "unknown")) return "unknown";
  if (health.status === "healthy" || (health.status === "unconfigured" && metrics.length > 0))
    return "healthy";
  return health.status;
}
