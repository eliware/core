export default function createUnavailableMetricResult(component, metric, error, checkedAt) {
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
