import summarizeVrrpSnapshot from "./vrrp/summary.mjs";
import collectVrrpSnapshot from "./vrrp/collector.mjs";

export default async function collectVrrp(metric, dependencies) {
  return summarizeVrrpSnapshot(await collectVrrpSnapshot(metric, dependencies));
}
