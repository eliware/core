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
