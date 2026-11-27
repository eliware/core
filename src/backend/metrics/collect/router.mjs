import { execFile as nodeExecFile } from "node:child_process";
import { promisify } from "node:util";
import collectInterfaces from "./router/interfaces.mjs";
import collectRoutes from "./router/routes.mjs";
import collectArp from "./router/arp.mjs";
import collectFrr from "./router/frr.mjs";
import collectRouterVrrp from "./router/vrrp.mjs";

const execFile = promisify(nodeExecFile);

export default async function collectRouterMetric(
  metric,
  {
    run = execFile,
    readFile,
    readlink,
    signalProcess,
    vrrpDelayMs = 50,
    wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds)),
    timeoutMs = 10_000,
  } = {},
) {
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
      return collectRouterVrrp(metric, {
        run,
        readFile,
        readlink,
        signalProcess,
        vrrpDelayMs,
        wait,
        timeoutMs,
      });
    default:
      throw new Error("Unsupported metric type");
  }
}
