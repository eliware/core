import summarizeVrrp from "../vrrp.mjs";
import collectVrrpSnapshot from "./vrrp/collector.mjs";

export default async function collectVrrp(metric, dependencies) {
  return summarizeVrrp(await collectVrrpSnapshot(metric, dependencies));
}
