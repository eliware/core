import bearerMatches from "./peer/token.mjs";
import mapPeerStatus from "./peer/status-state.mjs";

export default function createPeerMonitor({
  routerName = "Core router",
  peerUrl,
  peerToken,
  pollIntervalMs = 45_000,
  getLocalStatus,
  fetcher = fetch,
  now = () => new Date(),
  setIntervalFn = setInterval,
  clearIntervalFn = clearInterval,
} = {}) {
  let timer;
  let running;
  let peer = {
    name: "Peer router",
    configured: Boolean(peerUrl && peerToken),
    reachable: false,
    checkedAt: null,
    lastSuccessAt: null,
    dataAgeMs: null,
    status: null,
    error: null,
  };

  async function check() {
    if (!peerUrl || !peerToken) return getRouters();
    if (running) return running;
    running = (async () => {
      const checkedAt = now().toISOString();
      try {
        const response = await fetcher(peerUrl, {
          method: "GET",
          headers: { authorization: `Bearer ${peerToken}`, accept: "application/json" },
          cache: "no-store",
          redirect: "error",
          signal: AbortSignal.timeout(8_000),
        });
        if (!response.ok) throw new Error(`Peer returned HTTP ${response.status}.`);
        const snapshot = await response.json();
        const successAt = now().toISOString();
        peer = mapPeerStatus({ previous: peer, snapshot, checkedAt, successAt, now });
      } catch (error) {
        peer = mapPeerStatus({ previous: peer, checkedAt, error, now });
      }
      return getRouters();
    })().finally(() => {
      running = undefined;
    });
    return running;
  }

  function getRouters() {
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
  }

  return {
    check,
    getRouters,
    start() {
      if (timer !== undefined) return;
      timer = setIntervalFn(() => void check(), pollIntervalMs);
      timer.unref?.();
      void check();
    },
    async stop() {
      if (timer !== undefined) clearIntervalFn(timer);
      timer = undefined;
      await running;
    },
    getPeerSnapshot: getLocalStatus,
    isConfigured: () => Boolean(peerUrl && peerToken),
    matchesToken(candidate) {
      return bearerMatches(candidate, peerToken);
    },
  };
}
