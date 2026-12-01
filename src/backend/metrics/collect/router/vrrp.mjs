import getRouterCommandRunner from "./command-runner.mjs";
import collectVrrp from "../vrrp.mjs";

export default function collectRouterVrrp(metric, dependencies = {}) {
  return collectVrrp(metric, { ...dependencies, ...getRouterCommandRunner(dependencies) });
}
