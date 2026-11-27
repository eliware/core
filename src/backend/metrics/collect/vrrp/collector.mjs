export default async function collectVrrpSnapshot(requestSnapshot, readSnapshot) {
  try {
    await requestSnapshot();
  } catch {
    // Keep using the last snapshot when Keepalived cannot refresh it.
  }
  return readSnapshot();
}
