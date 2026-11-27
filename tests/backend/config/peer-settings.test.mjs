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
  expect(() => parsePeerSettings(settings)).toThrow(message);
});
