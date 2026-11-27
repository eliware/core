export default function registerStatusRoutes(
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
    isReady = () => true,
  } = {},
) {
  server.get("/health", async (_request, reply) => reply.send({ status: "ok" }));
  server.get("/ready", async (_request, reply) =>
    isReady() ? reply.send({ status: "ready" }) : reply.code(503).send({ status: "starting" }),
  );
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
    if (!isPeerConfigured() || !matchesPeerToken(request.headers.authorization))
      return reply.code(401).send({ error: "Unauthorized" });
    return reply.send({ name: routerName, ...getPeerSnapshot() });
  });
}
