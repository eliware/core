export default function validatePeerStatusResponse(snapshot) {
  if (
    !snapshot ||
    typeof snapshot !== "object" ||
    Array.isArray(snapshot) ||
    !isRecord(snapshot.health) ||
    typeof snapshot.health.status !== "string" ||
    !Array.isArray(snapshot.health.units) ||
    !snapshot.health.units.every(isRecord) ||
    !isRecord(snapshot.metrics) ||
    !Array.isArray(snapshot.metrics.components) ||
    !snapshot.metrics.components.every(isRecord)
  )
    throw new Error("Peer returned an invalid status document.");
  return snapshot;
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
