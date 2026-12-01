import { expect, test } from "@jest/globals";
import parsePeerSettings from "../../../../src/backend/config/peer/validation.mjs";

test("combines validated peer endpoint and runtime settings", () => {
  expect(
    parsePeerSettings({
      peerUrl: "https://router-b.example/api/peer/status",
      peerToken: "local-secret",
      routerName: "Router A",
      peerPollIntervalMs: "15000",
    }),
  ).toEqual({
    peerUrl: "https://router-b.example/api/peer/status",
    routerName: "Router A",
    peerToken: "local-secret",
    peerPollIntervalMs: 15_000,
  });
});
