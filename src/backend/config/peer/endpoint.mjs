export default function validatePeerEndpoint(application) {
  const peerUrl = application.peerUrl;
  if (peerUrl) {
    const parsed = new URL(peerUrl);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.hash)
      throw new TypeError("CORE_PEER_URL must be an HTTPS URL without credentials or a fragment.");
    if (!parsed.pathname.endsWith("/api/peer/status"))
      throw new TypeError("CORE_PEER_URL must end with /api/peer/status.");
  }
  return { peerUrl };
}
