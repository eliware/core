import createReport from "../availability/report.mjs";
import createWarning from "../warning.mjs";
import audit from "../audit.mjs";
export default function registerStatusApiRoutes(
  server,
  {
    repositoryPath,
    report = repositoryPath && createReport(repositoryPath),
    getHealthStatus = () => ({ status: "unconfigured", checkedAt: null, units: [] }),
    getMetricsStatus = () => ({ checkedAt: null, components: [] }),
    getDeploymentStatus = () => ({ status: "idle", steps: [] }),
    getRouterStatus = () => null,
    getPeerSnapshot = () => null,
    isPeerConfigured = () => false,
    matchesPeerToken = () => false,
    verifyStatus,
    catalog,
    routerName = "Core router",
  } = {},
) {
  const denied = createWarning(() => audit("peer", "read", "status", "denied"));
  server.get("/api/status", async (request, reply) => {
    let identity;
    if (
      request.headers["x-core-router"] !== undefined ||
      request.headers["x-core-revision"] !== undefined ||
      request.headers.authorization?.startsWith("Bearer cli.")
    ) {
      reply.header("Cache-Control", "no-store");
      const result = verifyStatus?.(request) ?? { code: 403, body: { ok: false, error: "denied" } };
      if (result.code !== 200) return reply.code(result.code).send(result.body);
      identity = {
        ...result.body,
        observedAt: new Date().toISOString(),
        catalog: (catalog?.components ?? []).map(({ id, health }) => ({ id, unit: health.unit })),
      };
    }
    const routers = getRouterStatus();
    const local = routers?.routers.find((row) => row.local);
    if (local && report) local.status = await report(local.status);
    return reply
      .header("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate")
      .send({
        ...identity,
        health: getHealthStatus(),
        metrics: getMetricsStatus(),
        deployment: local?.status?.deployment ?? getDeploymentStatus(),
        drift: local?.status?.availability?.drift,
        ...(routers ? { routers } : {}),
      });
  });
  server.get("/api/peer/status", async (request, reply) => {
    reply.header("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    if (!isPeerConfigured() || !matchesPeerToken(request.headers.authorization)) {
      denied("denied");
      return reply.code(401).send({ error: "Unauthorized" });
    }
    const snapshot = getPeerSnapshot();
    return reply.send({ name: routerName, ...(report ? await report(snapshot) : snapshot) });
  });
}
