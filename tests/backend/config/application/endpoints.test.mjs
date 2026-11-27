import { expect, test } from "@jest/globals";
import validateApplicationEndpoints from "../../../../src/backend/config/application/endpoints.mjs";

test("validates the dashboard and distinct HTTP endpoints", () => {
  expect(
    validateApplicationEndpoints({
      port: "9300",
      webhookPort: "9301",
      dashboardUrl: "https://router.example.com/",
    }),
  ).toEqual({
    tcpEndpoint: 9300,
    dashboardUrl: "https://router.example.com/",
    webhookEndpoint: 9301,
  });
});
