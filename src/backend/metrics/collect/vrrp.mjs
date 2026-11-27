import summarizeVrrp from "../vrrp.mjs";
import requestVrrpSnapshot from "./vrrp/request-snapshot.mjs";
import readVrrpSnapshot from "./vrrp/snapshot-reader.mjs";
import collectVrrpSnapshotWithFallback from "./vrrp/collector.mjs";

export default async function collectVrrp(metric, dependencies) {
  const snapshot = await collectVrrpSnapshotWithFallback(
    () => requestVrrpSnapshot(metric, dependencies),
    () => readVrrpSnapshot(metric, dependencies),
  );
  return summarizeVrrp(snapshot);
}
