import collectInterfaces from "./interfaces.mjs";
import collectRoutes from "./routes.mjs";
import collectArp from "./arp.mjs";
import collectFrr from "./frr.mjs";
import collectRouterVrrp from "./vrrp.mjs";

export default async function dispatchRouterMetric(metric, dependencies) {
  const { run, timeoutMs } = dependencies;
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
