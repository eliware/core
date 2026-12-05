import { expect, test } from "@jest/globals";
import createStartupConfiguration from "../../../src/backend/startup/configuration.mjs";

test("maps application settings to startup integrations and routes", () => {
  const healthUnits = ["core.service"];
  const catalog = { core: true };
  const snowflake = { workerId: 1, processId: 2 };
  expect(
    createStartupConfiguration({
      tcpEndpoint: 9300,
      dashboardUrl: "https://router.example.com",
      webhookEndpoint: 9301,
      logLevel: "debug",
      repositoryPath: "/router/config",
      githubWebhookSecret: "secret",
      discordWebhookUrl: "https://discord.example.com/webhook",
      githubBranch: "main",
      healthUnits,
      catalog,
      snowflake,
      routerName: "router-a",
      peerUrl: "https://router-b.example.com/api/peer/status",
      peerToken: "peer-token",
      peerPollIntervalMs: 5000,
    }),
  ).toEqual({
    tcpEndpoint: 9300,
    webhookEndpoint: 9301,
    logLevel: "debug",
    routerName: "router-a",
    integrations: {
      repositoryPath: "/router/config",
      tcpEndpoint: 9300,
      dashboardUrl: "https://router.example.com",
      githubWebhookSecret: "secret",
      discordWebhookUrl: "https://discord.example.com/webhook",
      githubBranch: "main",
      healthUnits,
      catalog,
      snowflake,
      routerName: "router-a",
      peerUrl: "https://router-b.example.com/api/peer/status",
      peerToken: "peer-token",
      peerPollIntervalMs: 5000,
    },
    webhook: { secret: "secret", branch: "main", enabled: true },
  });
});

test("disables webhook routes without both repository settings", () => {
  expect(createStartupConfiguration({ repositoryPath: "/router/config" }).webhook).toEqual({
    secret: undefined,
    branch: undefined,
    enabled: false,
  });
});
