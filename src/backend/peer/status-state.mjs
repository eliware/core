import validatePeerStatusResponse from "./response-validation.mjs";

export default function mapPeerStatus({ previous, snapshot, checkedAt, successAt, error, now }) {
  if (error) {
    let currentTime;
    try {
      currentTime = now().getTime();
    } catch {
      currentTime = Number.NaN;
    }
    const previousSuccessTime = Date.parse(previous.lastSuccessAt);
    return {
      name: previous.name,
      configured: true,
      reachable: false,
      checkedAt,
      lastSuccessAt: previous.lastSuccessAt,
      dataAgeMs:
        Number.isFinite(currentTime) && Number.isFinite(previousSuccessTime)
          ? Math.max(0, currentTime - previousSuccessTime)
          : null,
      status: null,
      error: error instanceof Error ? error.message : "Peer status request failed.",
    };
  }
  validatePeerStatusResponse(snapshot);
  return {
    name: typeof snapshot.name === "string" ? snapshot.name : "Peer router",
    configured: true,
    reachable: true,
    checkedAt,
    lastSuccessAt: successAt,
    dataAgeMs: 0,
    status: {
      availability: snapshot.availability,
      health: snapshot.health,
      metrics: snapshot.metrics,
      deployment: snapshot.deployment,
    },
    error: null,
  };
}
