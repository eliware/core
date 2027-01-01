import overallStatus from "../frontend/render/overall-status.mjs";
import formatHighAvailability from "../frontend/client/ha-state.mjs";
import healthStatus from "../backend/health/status.mjs";
export default function snapshot(data, component) {
  const { router, revision, observedAt, catalog, health, metrics, deployment, routers, drift } =
    data;
  if (
    typeof observedAt !== "string" ||
    !Number.isFinite(Date.parse(observedAt)) ||
    !Array.isArray(catalog) ||
    (!health && !metrics && !deployment && !routers) ||
    (health != null && (!Array.isArray(health.units) || typeof health.status !== "string")) ||
    (metrics != null && !Array.isArray(metrics.components)) ||
    (deployment != null && typeof deployment.status !== "string") ||
    (routers != null && !Array.isArray(routers.routers))
  )
    throw new Error("Invalid status.");
  let selectedHealth = health ?? null;
  let selectedMetrics = metrics ?? null;
  const list = routers?.routers ?? [];
  const ha = formatHighAvailability(
    list,
    list.find((row) => !row.local),
  );
  if (component) {
    const match = catalog.find((item) => item.id === component);
    if (!match) return { error: "component" };
    const units = health?.units.filter((unit) => unit.name === match.unit) ?? [];
    const components = metrics?.components.filter((item) => item.id === component) ?? [];
    selectedHealth = units.length ? healthStatus(units) : null;
    selectedMetrics = components.length ? { checkedAt: metrics.checkedAt, components } : null;
  }
  const status = overallStatus(
    selectedHealth ?? { status: "unknown" },
    selectedMetrics?.components,
  );
  return {
    ok: true,
    status,
    router,
    revision,
    observedAt,
    component: component ?? null,
    health: selectedHealth,
    metrics: selectedMetrics,
    ha,
    routers: component ? null : (routers ?? null),
    deployment: component ? null : (deployment ?? null),
    drift: component ? null : (drift ?? null),
  };
}
