import validatePeerStatusResponse from "./response-validation.mjs";

export default function mapPeerStatus({ previous, snapshot, checkedAt, successAt, error, now }) {
  if (error) {
    return {
      name: previous.name,
      configured: true,
      reachable: false,
      checkedAt,
      lastSuccessAt: previous.lastSuccessAt,
      dataAgeMs: previous.lastSuccessAt
        ? Math.max(0, now().getTime() - Date.parse(previous.lastSuccessAt))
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
      health: snapshot.health,
      metrics: snapshot.metrics,
      deployment: snapshot.deployment,
    },
    error: null,
  };
}
