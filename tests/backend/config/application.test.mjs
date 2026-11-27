import { expect, test } from "@jest/globals";
import { resolve } from "node:path";
import loadApplicationSettings from "../../../src/backend/config/application.mjs";

test("assembles and validates application settings", () => {
  expect(
    loadApplicationSettings({
      port: "8080",
      dashboardUrl: "https://router.example.com/",
      webhookPort: "8081",
      logLevel: "debug",
      githubBranch: "production",
      healthUnits: "sshd.service, frr.service",
      workerId: "7",
      processId: "11",
    }),
  ).toMatchObject({
    tcpEndpoint: 8080,
    dashboardUrl: "https://router.example.com/",
    webhookEndpoint: 8081,
    logLevel: "debug",
    githubBranch: "production",
    healthUnits: ["sshd.service", "frr.service"],
    catalog: null,
    snowflake: { workerId: 7, processId: 11 },
  });
});

test("loads the catalog while keeping extra health units", () => {
  const settings = loadApplicationSettings({
    port: "8080",
    repositoryPath: resolve("test-fixtures/router-catalog"),
    webhookPort: "8081",
    healthUnits: "core.service",
    workerId: "1",
    processId: "1",
  });

  expect(settings.catalog.components[0].health.unit).toBe("named.service");
  expect(settings.healthUnits).toEqual(["core.service"]);
});

test("validates secure peer settings and uses the default polling interval", () => {
  expect(
    loadApplicationSettings({
      port: "9300",
      webhookPort: "9301",
      routerName: "Router A",
      peerUrl: "https://router-b.example/api/peer/status",
      peerToken: "local-secret",
      workerId: "1",
      processId: "2",
    }),
  ).toMatchObject({
    routerName: "Router A",
    peerUrl: "https://router-b.example/api/peer/status",
    peerToken: "local-secret",
    peerPollIntervalMs: 45_000,
  });
});

test.each([
  [{ peerUrl: "https://router.example/api/peer/status" }, "CORE_PEER_TOKEN is required"],
  [{ peerToken: "secret" }, "CORE_PEER_URL is required"],
  [{ peerUrl: "http://router.example/api/peer/status", peerToken: "secret" }, "HTTPS URL"],
  [
    { peerUrl: "https://user:pass@router.example/api/peer/status", peerToken: "secret" },
    "HTTPS URL",
  ],
  [
    { peerUrl: "https://router.example/api/peer/status#fragment", peerToken: "secret" },
    "HTTPS URL",
  ],
  [{ peerUrl: "not a URL", peerToken: "secret" }, "Invalid URL"],
  [
    { peerUrl: "https://router.example/other", peerToken: "secret" },
    "must end with /api/peer/status",
  ],
  [{ peerPollIntervalMs: "1000" }, "integer from 5000 through 300000"],
])("rejects invalid peer settings", (settings, message) => {
  expect(() =>
    loadApplicationSettings({
      port: "9300",
      webhookPort: "9301",
      workerId: "1",
      processId: "2",
      ...settings,
    }),
  ).toThrow(message);
});
