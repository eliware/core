import { expect, test } from "@jest/globals";
import validatePeerEndpoint from "../../../../src/backend/config/peer/endpoint.mjs";

test("accepts a secure peer URL and token", () => {
  expect(
    validatePeerEndpoint({
      peerUrl: "https://router-b.example/api/peer/status",
      peerToken: "local-secret",
    }),
  ).toEqual({
    peerUrl: "https://router-b.example/api/peer/status",
    peerToken: "local-secret",
  });
});

test("allows peer settings to remain unset", () => {
  expect(validatePeerEndpoint({})).toEqual({ peerUrl: undefined, peerToken: undefined });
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
])("rejects invalid peer endpoints", (settings, message) => {
  expect(() => validatePeerEndpoint(settings)).toThrow(message);
});
