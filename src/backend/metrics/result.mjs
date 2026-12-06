import createMetricResult from "./result/success.mjs";
import createUnavailableMetricResult from "./result/unavailable.mjs";

export default async function collectMetricResult(component, metric, collect, now) {
  let checkedAt = null;
  try {
    checkedAt = now().toISOString();
    const values = await collect(metric, { now });
    return createMetricResult(component, metric, values, checkedAt);
  } catch (error) {
    return createUnavailableMetricResult(component, metric, error, checkedAt);
  }
}
