import { expect, test } from "@jest/globals";
import bearerMatches from "../../../src/backend/peer/token.mjs";

test("matches bearer tokens and rejects invalid candidates", () => {
  expect(bearerMatches("Bearer secret", "secret")).toBe(true);
  expect(bearerMatches("Bearer other", "secret")).toBe(false);
  expect(bearerMatches("Bearer long-secret", "secret")).toBe(false);
  expect(bearerMatches(undefined, "secret")).toBe(false);
  expect(bearerMatches("Bearer secret", "")).toBe(false);
});
