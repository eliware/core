import { expect, test } from "@jest/globals";
import validateApplicationSettings from "../../../../src/backend/config/application/validation.mjs";

test("rejects incomplete peer settings through the application validator", () => {
  expect(() =>
    validateApplicationSettings({
      port: "9300",
      webhookPort: "9301",
      workerId: "1",
      processId: "1",
      peerToken: "local-secret",
    }),
  ).toThrow("CORE_PEER_URL is required");
});
