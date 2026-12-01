import getRouterCommandRunner from "./router/command-runner.mjs";
import dispatchRouterMetric from "./router/dispatcher.mjs";

export default async function collectRouterMetric(metric, dependencies = {}) {
  const { run, timeoutMs } = getRouterCommandRunner(dependencies);
  return dispatchRouterMetric(metric, { ...dependencies, run, timeoutMs });
}
