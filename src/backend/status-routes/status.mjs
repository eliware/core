import audit from "../audit.mjs";
export default function registerStatusApiRoutes(
  server,
  {
    getHealthStatus = () => ({ status: "unconfigured", checkedAt: null, units: [] }),
    getMetricsStatus = () => ({ checkedAt: null, components: [] }),
    getDeploymentStatus = () => ({ status: "idle", steps: [] }),
    getRouterStatus = () => null,
    getPeerSnapshot = () => null,
    isPeerConfigured = () => false,
    matchesPeerToken = () => false,
    routerName = "Core router",
  } = {},
) {
  server.get("/api/status", async (_request, reply) => {
    const routers = getRouterStatus();
    return reply
      .header("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate")
      .send({
        health: getHealthStatus(),
        metrics: getMetricsStatus(),
        deployment: getDeploymentStatus(),
        ...(routers ? { routers } : {}),
      });
  });
  server.get("/api/peer/status", async (request, reply) => {
    reply.header("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    if (!isPeerConfigured() || !matchesPeerToken(request.headers.authorization)) {
      audit("peer", "read", "status", "denied");
      return reply.code(401).send({ error: "Unauthorized" });
    }
    audit("peer", "read", "status", "allowed");
    return reply.send({ name: routerName, ...getPeerSnapshot() });
  });
}
