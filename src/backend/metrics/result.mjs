import metricIsUnhealthy from "./health.mjs";

export default async function collectMetricResult(component, metric, collect, now) {
  let checkedAt = null;
  try {
    checkedAt = now().toISOString();
    const values = await collect(metric, { now });
    const unhealthy = metricIsUnhealthy(metric.type, values);
    return {
      id: component.id,
      name: component.name,
      type: metric.type,
      status: unhealthy ? "unhealthy" : "healthy",
      checkedAt,
      detail: unhealthy ? "The component reports an unhealthy state" : null,
      values,
    };
  } catch (error) {
    return {
      id: component.id,
      name: component.name,
      type: metric.type,
      status: "unavailable",
      checkedAt,
      detail: error instanceof Error ? error.message : "Metric check failed",
      values: null,
    };
  }
}
