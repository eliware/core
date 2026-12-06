import metricIsUnhealthy from "../health.mjs";

export default function createMetricResult(component, metric, values, checkedAt) {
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
}
