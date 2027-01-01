import Fastify from "fastify";
import { afterEach, expect, test } from "@jest/globals";
import registerStatusApiRoutes from "../../../src/backend/status-routes/status.mjs";
import register from "../../../src/backend/audit-output.mjs";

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

test("keeps successful peer polls silent and limits denied requests", async () => {
  server = Fastify({ logger: false });
  registerStatusApiRoutes(server, {
    isPeerConfigured: () => true,
    matchesPeerToken: (value) => value === "Bearer synthetic-secret",
  });
  const lines = [];
  const stop = register((line) => lines.push(line));
  try {
    for (let i = 0; i < 100; i++)
      expect(
        (
          await server.inject({
            url: "/api/peer/status",
            headers: { authorization: "Bearer synthetic-secret" },
          })
        ).statusCode,
      ).toBe(200);
    expect(lines).toEqual([]);
    for (let i = 0; i < 10; i++) await server.inject({ url: "/api/peer/status" });
    expect(lines).toHaveLength(1);
    expect(JSON.parse(lines[0]).result).toBe("denied");
    expect(lines[0]).not.toContain("synthetic-secret");
  } finally {
    stop();
  }
});

test("fails closed without an authorization provider", async () => {
  server = Fastify({ logger: false });
  registerStatusApiRoutes(server);
  expect(
    (await server.inject({ url: "/api/status", headers: { "x-core-router": "core1" } })).statusCode,
  ).toBe(403);
});
test("returns an empty component list without a catalog", async () => {
  server = Fastify({ logger: false });
  registerStatusApiRoutes(server, { verifyStatus: () => ({ code: 200, body: { ok: true } }) });
  const result = await server.inject({ url: "/api/status", headers: { "x-core-router": "core1" } });
  expect(result.json().catalog).toEqual([]);
});

test("shares local evidence through both read routes", async () => {
  server = Fastify({ logger: false });
  const availability = { drift: { state: "current" } };
  registerStatusApiRoutes(server, {
    report: async (data) => ({ ...data, availability }),
    getRouterStatus: () => ({
      routers: [{ local: true, status: { deployment: { status: "stale" } } }],
    }),
    getPeerSnapshot: () => ({}),
    isPeerConfigured: () => true,
    matchesPeerToken: () => true,
  });
  const result = (await server.inject("/api/status")).json();
  expect(result.drift).toEqual(availability.drift);
  expect(result.deployment.status).toBe("stale");
  expect((await server.inject("/api/peer/status")).json().availability).toEqual(availability);
});

test("accepts a repository before peer setup", async () => {
  server = Fastify({ logger: false });
  registerStatusApiRoutes(server, { repositoryPath: "/lab" });
  expect((await server.inject("/api/status")).statusCode).toBe(200);
});
