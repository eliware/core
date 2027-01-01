import Fastify from "fastify";
import { afterEach, expect, test } from "@jest/globals";
import registerStatusApiRoutes from "../../../src/backend/status-routes/status.mjs";

let server;

afterEach(async () => {
  if (server) await server.close();
  server = undefined;
});

test("returns health, metrics, deployment, and combined router status", async () => {
  server = Fastify({ logger: false });
  registerStatusApiRoutes(server, {
    getHealthStatus: () => ({ status: "unhealthy", units: [{ name: "frr.service" }] }),
    getDeploymentStatus: () => ({ status: "failed", failedStep: "npm test" }),
    getMetricsStatus: () => ({ checkedAt: "2026-11-19T12:00:00.000Z", components: [] }),
    getRouterStatus: () => ({ routers: [{ name: "Router A" }] }),
  });
  const response = await server.inject({ method: "GET", url: "/api/status" });
  expect(response.statusCode).toBe(200);
  expect(response.headers["cache-control"]).toContain("no-store");
  expect(response.json()).toEqual({
    health: { status: "unhealthy", units: [{ name: "frr.service" }] },
    metrics: { checkedAt: "2026-11-19T12:00:00.000Z", components: [] },
    deployment: { status: "failed", failedStep: "npm test" },
    routers: { routers: [{ name: "Router A" }] },
  });
});

test("uses defaults when status providers are not configured", async () => {
  server = Fastify({ logger: false });
  registerStatusApiRoutes(server);
  const response = await server.inject({ method: "GET", url: "/api/status" });
  expect(response.json()).toEqual({
    health: { status: "unconfigured", checkedAt: null, units: [] },
    metrics: { checkedAt: null, components: [] },
    deployment: { status: "idle", steps: [] },
  });
});

test("requires a configured bearer token and returns only local peer data", async () => {
  server = Fastify({ logger: false });
  registerStatusApiRoutes(server, {
    routerName: "Router A",
    isPeerConfigured: () => true,
    matchesPeerToken: (value) => value === "Bearer shared-secret",
    getPeerSnapshot: () => ({
      health: { status: "healthy" },
      metrics: { components: [] },
      deployment: { status: "idle", steps: [] },
    }),
  });
  const denied = await server.inject({ method: "GET", url: "/api/peer/status" });
  expect(denied.statusCode).toBe(401);
  expect(denied.headers["cache-control"]).toContain("no-store");
  const allowed = await server.inject({
    method: "GET",
    url: "/api/peer/status",
    headers: { authorization: "Bearer shared-secret" },
  });
  expect(allowed.statusCode).toBe(200);
  expect(allowed.json()).toEqual({
    name: "Router A",
    health: { status: "healthy" },
    metrics: { components: [] },
    deployment: { status: "idle", steps: [] },
  });
});

test("uses default peer token checks and router names", async () => {
  server = Fastify({ logger: false });
  registerStatusApiRoutes(server, { isPeerConfigured: () => true });
  const denied = await server.inject({ method: "GET", url: "/api/peer/status" });
  expect(denied.statusCode).toBe(401);
  await server.close();
  server = Fastify({ logger: false });
  registerStatusApiRoutes(server, {
    isPeerConfigured: () => true,
    matchesPeerToken: () => true,
  });
  const allowed = await server.inject({ method: "GET", url: "/api/peer/status" });
  expect(allowed.json()).toEqual({ name: "Core router" });
});

test("rejects unconfigured reads and peer writes", async () => {
  server = Fastify({ logger: false });
  registerStatusApiRoutes(server);
  expect((await server.inject({ method: "GET", url: "/api/peer/status" })).statusCode).toBe(401);
  expect((await server.inject({ method: "POST", url: "/api/peer/status" })).statusCode).toBe(404);
});
