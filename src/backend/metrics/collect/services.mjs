import createServiceMetricDependencies from "./services/dependencies.mjs";
import dispatchServiceMetric from "./services/dispatcher.mjs";

export default function collectServiceMetric(metric, dependencies = {}) {
  const options = createServiceMetricDependencies(dependencies);
  return dispatchServiceMetric(metric, options);
}
