import requestVrrpSnapshot from "./vrrp/request-snapshot.mjs";
import readVrrpSnapshot from "./vrrp/snapshot-reader.mjs";
import collectVrrpSnapshotWithFallback from "./vrrp/collector.mjs";

export default function collectVrrpSnapshot(metric, dependencies = {}) {
  return collectVrrpSnapshotWithFallback(
    () => requestVrrpSnapshot(metric, dependencies),
    () => readVrrpSnapshot(metric, dependencies),
  );
}
