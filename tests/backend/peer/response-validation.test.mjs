import { expect, test } from "@jest/globals";
import validatePeerStatusResponse from "../../../src/backend/peer/response-validation.mjs";

test("accepts a peer document with health and metrics", () => {
  const snapshot = {
    health: { status: "healthy", checkedAt: null, units: [] },
    metrics: { checkedAt: null, components: [] },
    deployment: { status: "idle", steps: [] },
  };

  expect(validatePeerStatusResponse(snapshot)).toBe(snapshot);
});

test.each([
  null,
  [],
  {},
  { health: {}, metrics: {} },
  { health: [], metrics: {} },
  { health: {}, metrics: [] },
  { health: { status: "healthy", units: [null] }, metrics: { components: [] } },
  { health: { status: "healthy", units: [] }, metrics: { components: [null] } },
  { health: { status: "healthy", units: [] }, metrics: { components: [] } },
  { health: {} },
  { metrics: {} },
])("rejects an invalid peer document %j", (snapshot) => {
  expect(() => validatePeerStatusResponse(snapshot)).toThrow(
    "Peer returned an invalid status document.",
  );
});
