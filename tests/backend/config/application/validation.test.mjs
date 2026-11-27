import { expect, test } from "@jest/globals";
import validateApplicationSettings from "../../../../src/backend/config/application/validation.mjs";

test("validates endpoints, webhook URLs, branch, peer settings, and Snowflake options", () => {
  expect(
    validateApplicationSettings({
      port: "9300",
      webhookPort: "9301",
      dashboardUrl: "https://router.example.com/",
      githubBranch: "main",
      healthUnits: "core.service",
      workerId: "1",
      processId: "2",
    }),
  ).toMatchObject({
    tcpEndpoint: 9300,
    webhookEndpoint: 9301,
    dashboardUrl: "https://router.example.com/",
    githubBranch: "main",
    healthUnits: ["core.service"],
    snowflake: { workerId: 1, processId: 2 },
  });
});
