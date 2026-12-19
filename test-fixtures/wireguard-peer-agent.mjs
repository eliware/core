import Fastify from "fastify";
import { readFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import createPeerMonitor from "../src/backend/peer-monitor.mjs";
import registerStatusApiRoutes from "../src/backend/status-routes/status.mjs";
import collectVrrp from "../src/backend/metrics/collect/vrrp.mjs";
import collectWireguard from "../src/backend/metrics/collect/services/wireguard.mjs";
import createWireguardCache from "../src/backend/peer/wireguard/cache.mjs";
import readPeerToken from "../src/backend/peer/access/read-peer-token.mjs";
import parseWireguardPolicy from "../src/backend/peer/wireguard/policy.mjs";

const run = promisify(execFile);
const policy = parseWireguardPolicy(process.env.CORE_FIXTURE_POLICY);
const directory = process.env.CORE_FIXTURE_CACHE;
const token = readPeerToken({ path: process.env.CORE_FIXTURE_TOKEN }).token;
const cache = createWireguardCache();
let snapshot = {
  health: { status: "healthy", units: [] },
  metrics: { components: [] },
  deployment: { status: "idle", steps: [] },
};
let refreshing;
async function refresh() {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    const checkedAt = new Date().toISOString();
    const results = await Promise.allSettled([
      collectVrrp({}, { run, timeoutMs: 5000 }),
      collectWireguard({ run, now: () => new Date(), timeoutMs: 5000 }),
    ]);
    snapshot = {
      ...snapshot,
      metrics: {
        components: results.map((result, index) => ({
          type: index ? "wireguard-peers" : "vrrp",
          status: result.status === "fulfilled" ? "healthy" : "unavailable",
          checkedAt,
          values: result.status === "fulfilled" ? result.value : null,
        })),
      },
    };
  })().finally(() => {
    refreshing = undefined;
  });
  return refreshing;
}
const monitor = createPeerMonitor({
  peerUrl: process.env.CORE_FIXTURE_PEER,
  peerToken: token,
  wireguardPolicy: policy,
  cacheDirectory: directory,
  pollIntervalMs: 5000,
  getLocalStatus: () => snapshot,
});
const server = Fastify({
  logger: false,
  https: {
    key: await readFile(process.env.CORE_FIXTURE_TLS_KEY),
    cert: await readFile(process.env.CORE_FIXTURE_TLS_CERT),
  },
});
registerStatusApiRoutes(server, {
  getHealthStatus: () => snapshot.health,
  getMetricsStatus: () => snapshot.metrics,
  getDeploymentStatus: () => snapshot.deployment,
  getPeerSnapshot: monitor.getPeerSnapshot,
  isPeerConfigured: monitor.isConfigured,
  matchesPeerToken: monitor.matchesToken,
});
server.get("/fixture/check", async () => {
  await refresh();
  const routers = await monitor.check();
  const cached = await cache.read(directory);
  return {
    reachable: routers.routers[1].reachable,
    address: cached?.address ?? null,
    port: cached?.port ?? null,
  };
});
await refresh();
await server.listen({ host: process.env.CORE_FIXTURE_ADDRESS, port: 9443 });
setInterval(() => void refresh(), 1000).unref();
monitor.start();
