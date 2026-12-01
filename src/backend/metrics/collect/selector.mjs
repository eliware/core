import classifyMetricType from "../../../metrics/metric-types.mjs";
import collectRouterMetric from "./router.mjs";
import dispatchServiceMetric from "./service-dispatch.mjs";

export default function selectMetricCollector(metric) {
  return classifyMetricType(metric.type) === "service"
    ? dispatchServiceMetric
    : collectRouterMetric;
}
