export default function parsePeerSettings(application) {
  const peerUrl = application.peerUrl;
  const peerToken = application.peerToken;
  if (peerUrl && !peerToken) throw new TypeError("CORE_PEER_TOKEN is required with CORE_PEER_URL.");
  if (peerToken && !peerUrl) throw new TypeError("CORE_PEER_URL is required with CORE_PEER_TOKEN.");
  if (peerUrl) {
    const parsed = new URL(peerUrl);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.hash)
      throw new TypeError("CORE_PEER_URL must be an HTTPS URL without credentials or a fragment.");
    if (!parsed.pathname.endsWith("/api/peer/status"))
      throw new TypeError("CORE_PEER_URL must end with /api/peer/status.");
  }
  const interval = Number(application.peerPollIntervalMs ?? 45_000);
  if (!Number.isInteger(interval) || interval < 5_000 || interval > 300_000)
    throw new TypeError("CORE_PEER_POLL_INTERVAL_MS must be an integer from 5000 through 300000.");
  return {
    routerName: application.routerName || "Core router",
    peerUrl,
    peerToken,
    peerPollIntervalMs: interval,
  };
}
