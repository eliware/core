import collectRouterMetric from "./collect/router.mjs";
import dispatchServiceMetric from "./collect/service-dispatch.mjs";

export default function collectMetric(metric, options = {}) {
  const serviceCollection = dispatchServiceMetric(metric, options);
  return serviceCollection ?? collectRouterMetric(metric, options);
}
