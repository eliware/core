import collectServiceMetric from "./services.mjs";
import classifyMetricType from "../../../metrics/metric-types.mjs";

export default function dispatchServiceMetric(metric, options) {
  if (classifyMetricType(metric.type) !== "service") return undefined;
  return collectServiceMetric(metric, options);
}
