import requestVrrpSnapshot from "./vrrp/request-snapshot.mjs";
import readVrrpSnapshot from "./vrrp/snapshot-reader.mjs";

export default async function collectVrrpSnapshot(metric, dependencies = {}) {
  try {
    await requestVrrpSnapshot(metric, dependencies);
  } catch {
    // Use the configured snapshot when Keepalived cannot produce a new one.
  }
  return readVrrpSnapshot(metric, dependencies);
}
