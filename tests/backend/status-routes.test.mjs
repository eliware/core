import Fastify from "fastify";
import { afterEach, expect, test } from "@jest/globals";
import registerStatusRoutes from "../../src/backend/status-routes.mjs";

let server;

afterEach(async () => {
  if (server) await server.close();
  server = undefined;
});

test("registers readiness and status endpoints through the route coordinator", async () => {
  server = Fastify({ logger: false });
  registerStatusRoutes(server);

  for (const url of ["/health", "/ready", "/api/status", "/api/peer/status"]) {
    const response = await server.inject({ method: "GET", url });
    expect(response.statusCode).not.toBe(404);
  }
  expect(server.hasRoute({ method: "GET", url: "/api/peer/status" })).toBe(true);
});

import access from "../../test-fixtures/access.mjs";
import dashboard from "../../test-fixtures/dashboard.mjs";
test("protects the CLI view and shares the dashboard snapshot", async () => {
  server = Fastify({ logger: false });
  const { router, authorization, policy, target, entry } = access();
  const data = dashboard(router);
  registerStatusRoutes(server, {
    host: router,
    repositoryPath: "/eliware/" + router,
    read: () => policy,
    check: () => {},
    inspect: () => target,
    matchesPeerToken: () => false,
    catalog: { components: [{ id: "haproxy", health: { unit: "haproxy.service" } }] },
    getHealthStatus: () => data.health,
    getMetricsStatus: () => data.metrics,
    getRouterStatus: () => data.routers,
    getDeploymentStatus: () => data.deployment,
  });
  const browser = (await server.inject({ url: "/api/status" })).json();
  const get = () =>
    server.inject({
      url: "/api/status",
      headers: { authorization, "x-core-router": router, "x-core-revision": target.revision },
    });
  expect((await get()).json()).toMatchObject({
    ...browser,
    router,
    revision: target.revision,
    scope: "read",
    catalog: data.catalog,
  });
  entry.scopes = ["deploy"];
  expect((await get()).statusCode).toBe(403);
});
