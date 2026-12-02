export default function validatePeerStatusResponse(snapshot) {
  if (
    !snapshot ||
    typeof snapshot !== "object" ||
    Array.isArray(snapshot) ||
    !isRecord(snapshot.health) ||
    !isRecord(snapshot.metrics)
  )
    throw new Error("Peer returned an invalid status document.");
  return snapshot;
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
