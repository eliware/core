import { expect, test } from "@jest/globals";
import parsePeerSettings from "../../../src/backend/config/peer-settings.mjs";

test("validates secure peer settings and uses the default polling interval", () => {
  expect(
    parsePeerSettings({
      routerName: "Router A",
      peerUrl: "https://router-b.example/api/peer/status",
      peerToken: "local-secret",
    }),
  ).toEqual({
    routerName: "Router A",
    peerUrl: "https://router-b.example/api/peer/status",
    peerToken: "local-secret",
    peerPollIntervalMs: 45_000,
  });
});

test.each([
  [{ peerUrl: "https://router-b.example/api/peer/status" }, "CORE_PEER_TOKEN is required"],
  [{ peerToken: "local-secret" }, "CORE_PEER_URL is required"],
])("requires peer URLs and tokens together", (settings, message) => {
  expect(() => parsePeerSettings(settings)).toThrow(message);
});
