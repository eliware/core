import parsePeerUrl from "./url.mjs";

export default function validatePeerEndpoint(application) {
  const peerUrl = application.peerUrl;
  if (peerUrl) {
    const parsed = parsePeerUrl(peerUrl);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.hash)
      throw new TypeError("CORE_PEER_URL must be an HTTPS URL without credentials or a fragment.");
    if (parsed.pathname !== "/api/peer/status" || parsed.search)
      throw new TypeError("CORE_PEER_URL must use the /api/peer/status route without a query.");
  }
  return { peerUrl };
}
