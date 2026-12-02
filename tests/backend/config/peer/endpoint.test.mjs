import { expect, test } from "@jest/globals";
import validatePeerEndpoint from "../../../../src/backend/config/peer/endpoint.mjs";

test("accepts a secure peer URL", () => {
  expect(
    validatePeerEndpoint({
      peerUrl: "https://router-b.example/api/peer/status",
    }),
  ).toEqual({ peerUrl: "https://router-b.example/api/peer/status" });
});

test("allows peer settings to remain unset", () => {
  expect(validatePeerEndpoint({})).toEqual({ peerUrl: undefined });
});

test.each([
  [{ peerUrl: "http://router.example/api/peer/status" }, "HTTPS URL"],
  [
    { peerUrl: "https://user:pass@router.example/api/peer/status", peerToken: "secret" },
    "HTTPS URL",
  ],
  [
    { peerUrl: "https://router.example/api/peer/status#fragment", peerToken: "secret" },
    "HTTPS URL",
  ],
  [
    { peerUrl: "https://router.example/other", peerToken: "secret" },
    "must use the /api/peer/status route",
  ],
  [
    { peerUrl: "https://router.example/api/peer/status?target=other", peerToken: "secret" },
    "without a query",
  ],
])("rejects invalid peer endpoints", (settings, message) => {
  expect(() => validatePeerEndpoint(settings)).toThrow(message);
});
