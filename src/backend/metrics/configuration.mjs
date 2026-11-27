import selectConfiguredMetricSources from "./configured-sources.mjs";
import createInitialMetricsStatus from "./initial-status.mjs";

export default function createMetricsConfiguration(catalog) {
  const configured = selectConfiguredMetricSources(catalog);
  return { configured, initialStatus: createInitialMetricsStatus(configured) };
}
