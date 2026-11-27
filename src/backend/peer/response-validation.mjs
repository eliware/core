export default function validatePeerStatusResponse(snapshot) {
  if (!snapshot || typeof snapshot !== "object" || !snapshot.health || !snapshot.metrics)
    throw new Error("Peer returned an invalid status document.");
  return snapshot;
}
