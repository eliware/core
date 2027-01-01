import { randomUUID } from "node:crypto";
import audit from "./audit.mjs";
import bearerMatches from "./peer/token.mjs";
import mapPeerStatus from "./peer/status-state.mjs";
import createPeerRouterStatus from "./peer/router-status.mjs";
import createWireguardCache from "./peer/wireguard/cache.mjs";
import getWireguardObservation from "./peer/wireguard/advertise.mjs";
const wireguardCache = createWireguardCache();

export default function createPeerMonitor({
  routerName = "Core router",
  peerUrl,
  peerToken,
  wireguardPolicy,
  cacheDirectory = wireguardCache.directory,
  cacheObservation = wireguardCache.write,
  pollIntervalMs = 45_000,
  getLocalStatus,
  fetcher = fetch,
  now = () => new Date(),
  setIntervalFn = setInterval,
  clearIntervalFn = clearInterval,
} = {}) {
  let cacheFailure;
  let peerFailure;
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
  function safeNow() {
    try {
      const current = now();
      if (current instanceof Date && Number.isFinite(current.getTime())) return current;
    } catch {}
    return new Date();
  }
  const getRouters = createPeerRouterStatus({
    routerName,
    pollIntervalMs,
    getLocalStatus,
    now: safeNow,
    getPeer: () => peer,
  });

  async function check() {
    if (!peerUrl || !peerToken) return getRouters();
    if (running) return running;
    running = (async () => {
      const checkedAt = safeNow().toISOString();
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
        const successAt = safeNow().toISOString();
        peer = mapPeerStatus({ previous: peer, snapshot, checkedAt, successAt, now: safeNow });
        if (peerFailure) {
          audit("peer", "poll", "status", "recovered", { operationId: peerFailure });
          peerFailure = undefined;
        }
        if (wireguardPolicy) {
          try {
            const updated = await cacheObservation({
              snapshot,
              local: getLocalStatus(),
              policy: wireguardPolicy,
              directory: cacheDirectory,
              now: safeNow().getTime(),
            });
            if (updated && cacheFailure) {
              audit("peer", "cache", "wireguard", "recovered", { operationId: cacheFailure });
              cacheFailure = undefined;
            }
          } catch {
            if (!cacheFailure) {
              cacheFailure = randomUUID();
              audit("peer", "cache", "wireguard", "failed", { operationId: cacheFailure });
            }
          }
        }
      } catch (error) {
        if (!peerFailure) {
          peerFailure = randomUUID();
          audit("peer", "poll", "status", "failed", { operationId: peerFailure });
        }
        peer = mapPeerStatus({ previous: peer, checkedAt, error, now: safeNow });
      }
      return getRouters();
    })().finally(() => {
      running = undefined;
    });
    return running;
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
    getPeerSnapshot() {
      const snapshot = getLocalStatus();
      if (!wireguardPolicy) return snapshot;
      const observation = getWireguardObservation(snapshot, wireguardPolicy, safeNow().getTime());
      return observation ? { ...snapshot, wireguardObservation: observation } : snapshot;
    },
    isConfigured: () => Boolean(peerUrl && peerToken),
    matchesToken(candidate) {
      return bearerMatches(candidate, peerToken);
    },
  };
}
