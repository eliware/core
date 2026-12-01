export default function createRouterStatus({ routerName, pollIntervalMs, getLocalStatus, now }) {
  return function getRouters(peer) {
    const timestamp = now().toISOString();
    const peerStatus = {
      ...peer,
      dataAgeMs: peer.lastSuccessAt
        ? Math.max(0, now().getTime() - Date.parse(peer.lastSuccessAt))
        : null,
    };
    return {
      checkedAt: timestamp,
      refreshIntervalMs: pollIntervalMs,
      routers: [
        {
          name: routerName,
          local: true,
          reachable: true,
          checkedAt: timestamp,
          status: getLocalStatus(),
        },
        peerStatus,
      ],
    };
  };
}
