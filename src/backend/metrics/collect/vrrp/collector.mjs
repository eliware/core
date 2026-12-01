import requestVrrpSnapshot from "./request-snapshot.mjs";
import readVrrpSnapshot from "./snapshot/reader.mjs";

export default async function collectVrrpSnapshot(metric, dependencies) {
  try {
    await requestVrrpSnapshot(metric, dependencies);
  } catch {
    // Keep using the last snapshot when Keepalived cannot refresh it.
  }
  return readVrrpSnapshot(metric, dependencies);
}
