import getRouterCommandRunner from "./router/command-runner.mjs";
import collectInterfaces from "./router/interfaces.mjs";
import collectRoutes from "./router/routes.mjs";
import collectArp from "./router/arp.mjs";
import collectFrr from "./router/frr.mjs";
import collectRouterVrrp from "./router/vrrp.mjs";

export default async function collectRouterMetric(metric, dependencies = {}) {
  const { run, timeoutMs } = getRouterCommandRunner(dependencies);
  switch (metric.type) {
    case "interfaces":
      return collectInterfaces({ run, timeoutMs });
    case "routes":
      return collectRoutes({ run, timeoutMs });
    case "arp":
      return collectArp({ run, timeoutMs });
    case "frr":
      return collectFrr({ run, timeoutMs });
    case "vrrp":
      return collectRouterVrrp(metric, dependencies);
    default:
      throw new Error("Unsupported metric type");
  }
}
