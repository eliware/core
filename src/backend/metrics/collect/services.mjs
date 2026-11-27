import createServiceMetricDependencies from "./services/dependencies.mjs";
import dispatchServiceMetric from "./services/dispatcher.mjs";
import timeoutMs from "./services/timeout.mjs";

export default function collectServiceMetric(metric, dependencies = {}) {
  const options = { timeoutMs, ...createServiceMetricDependencies(dependencies) };
  return dispatchServiceMetric(metric, options);
}
