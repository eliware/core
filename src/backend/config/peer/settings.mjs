export default function parsePeerRuntimeSettings(application) {
  const interval = Number(application.peerPollIntervalMs ?? 45_000);
  if (!Number.isInteger(interval) || interval < 5_000 || interval > 300_000)
    throw new TypeError("CORE_PEER_POLL_INTERVAL_MS must be an integer from 5000 through 300000.");
  return {
    routerName: application.routerName || "Core router",
    peerPollIntervalMs: interval,
  };
}
