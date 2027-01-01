export default function plan({ device, gateway, metric, repairMissing, repairFrom }, routes) {
  const candidates = routes.filter((route) => (route.metric ?? 0) <= metric);
  if (!candidates.length) return repairMissing ? "add" : "missing";
  const [route] = candidates;
  if (
    candidates.length !== 1 ||
    route.dst !== "default" ||
    route.metric !== metric ||
    route.protocol !== "static" ||
    route.dev !== device ||
    !Array.isArray(route.flags) ||
    route.flags.some((flag) => flag !== "onlink") ||
    Object.keys(route).some(
      (key) => !["dst", "gateway", "metric", "dev", "protocol", "flags"].includes(key),
    )
  )
    return "conflict";
  if (route.gateway === gateway && route.flags.includes("onlink")) return "healthy";
  return repairFrom.includes(route.gateway) ? "change" : "conflict";
}
