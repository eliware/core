import { expect, test } from "@jest/globals";
import validateApplicationEndpoints from "../../../../src/backend/config/application/endpoints.mjs";

test("uses the dashboard endpoint as the default URL", () => {
  expect(
    validateApplicationEndpoints({
      port: "9300",
      webhookPort: "9301",
    }),
  ).toEqual({
    tcpEndpoint: 9300,
    dashboardUrl: "http://127.0.0.1:9300/",
    webhookEndpoint: 9301,
  });
});
