import selectMetricCollector from "./collect/selector.mjs";

export default function collectMetric(metric, options = {}) {
  return selectMetricCollector(metric)(metric, options);
}
