import requestVrrpSnapshot from "../request-snapshot.mjs";

export default async function refreshVrrpSnapshot(metric, dependencies) {
  try {
    await requestVrrpSnapshot(metric, dependencies);
  } catch {
    // Keep using the last snapshot when Keepalived cannot refresh it.
  }
}
