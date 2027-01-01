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
    report: async (snapshot) => snapshot,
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

test("returns identical evidence in CLI text, CLI JSON and router cards", async () => {
  const { default: snapshot } = await import("../../src/cli/snapshot.mjs");
  const { default: text } = await import("../../src/cli/status-text.mjs");
  const { default: render } = await import("../../src/frontend/render/routers.mjs");
  const { default: create } = await import("../../src/backend/availability/report.mjs");
  const { default: fixture } = await import("../../test-fixtures/credentials.mjs");
  const { router, authorization, policy, target } = access();
  const data = dashboard(router);
  data.routers.routers[0].reachable = true;
  data.routers.routers[0].status.deployment = data.deployment;
  server = Fastify({ logger: false });
  const report = create("/lab", {
    io: fixture().fs,
    inspect: () => ({ state: "changed", desired: target.revision }),
  });
  registerStatusRoutes(server, {
    host: router,
    repositoryPath: "/eliware/" + router,
    read: () => policy,
    check: () => {},
    inspect: () => target,
    report,
    matchesPeerToken: () => false,
    getHealthStatus: () => data.health,
    getMetricsStatus: () => data.metrics,
    getRouterStatus: () => data.routers,
  });
  const response = await server.inject({
    url: "/api/status",
    headers: { authorization, "x-core-router": router, "x-core-revision": target.revision },
  });
  const body = response.json();
  expect(response.statusCode).toBe(200);
  const output = snapshot(body);
  expect(output.drift.state).toBe("changed");
  expect(text(output).join(" ")).toContain(target.revision);
  const lines = [];
  const element = () => ({
    append: (child) => lines.push(child.textContent),
    replaceChildren: () => {},
  });
  render({ querySelector: element, createElement: element }, body.routers);
  expect(lines.join(" ")).toContain("Configuration changed");
  expect(lines.join(" ")).toContain(target.revision);
});
