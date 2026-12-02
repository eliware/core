import { expect, test } from "@jest/globals";
import validatePeerStatusResponse from "../../../src/backend/peer/response-validation.mjs";

test("accepts a peer document with health and metrics", () => {
  const snapshot = { health: {}, metrics: {} };

  expect(validatePeerStatusResponse(snapshot)).toBe(snapshot);
});

test.each([
  null,
  [],
  {},
  { health: [], metrics: {} },
  { health: {}, metrics: [] },
  { health: {} },
  { metrics: {} },
])("rejects an invalid peer document %j", (snapshot) => {
  expect(() => validatePeerStatusResponse(snapshot)).toThrow(
    "Peer returned an invalid status document.",
  );
});
