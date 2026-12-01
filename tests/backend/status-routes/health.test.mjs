import Fastify from "fastify";
import { afterEach, expect, test } from "@jest/globals";
import registerHealthRoutes from "../../../src/backend/status-routes/health.mjs";

let server;

afterEach(async () => {
  if (server) await server.close();
  server = undefined;
});

test.each([
  ["/health", { status: "ok" }],
  ["/ready", { status: "ready" }],
])("returns a successful response from %s", async (url, expected) => {
  server = Fastify({ logger: false });
  registerHealthRoutes(server);
  const response = await server.inject({ method: "GET", url });
  expect(response.statusCode).toBe(200);
  expect(response.json()).toEqual(expected);
});

test("reports that the application is starting until it becomes ready", async () => {
  server = Fastify({ logger: false });
  registerHealthRoutes(server, { isReady: () => false });
  const response = await server.inject({ method: "GET", url: "/ready" });
  expect(response.statusCode).toBe(503);
  expect(response.json()).toEqual({ status: "starting" });
});
