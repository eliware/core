export default function createInitialMetricsStatus(configured) {
  return {
    checkedAt: null,
    components: configured.map(({ component, metric }) => ({
      id: component.id,
      name: component.name,
      type: metric.type,
      status: "unknown",
      checkedAt: null,
      detail: "Waiting for first check",
      values: null,
    })),
  };
}
