import { timingSafeEqual } from "node:crypto";

function bearerMatches(candidate, token) {
  if (!token || typeof candidate !== "string") return false;
  const expected = Buffer.from(`Bearer ${token}`);
  const actual = Buffer.from(candidate);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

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
        if (!snapshot || typeof snapshot !== "object" || !snapshot.health || !snapshot.metrics)
          throw new Error("Peer returned an invalid status document.");
        const successAt = now().toISOString();
        peer = {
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
      } catch (error) {
        peer = {
          name: peer.name,
          configured: true,
          reachable: false,
          checkedAt,
          lastSuccessAt: peer.lastSuccessAt,
          dataAgeMs: peer.lastSuccessAt
            ? Math.max(0, now().getTime() - Date.parse(peer.lastSuccessAt))
            : null,
          status: null,
          error: error instanceof Error ? error.message : "Peer status request failed.",
        };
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
