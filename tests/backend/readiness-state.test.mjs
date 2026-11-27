import { expect, test } from "@jest/globals";
import createReadinessState from "../../src/backend/readiness-state.mjs";

test("tracks readiness through startup and shutdown transitions", () => {
  const state = createReadinessState();
  expect(state.isReady()).toBe(false);
  state.markReady();
  expect(state.isReady()).toBe(true);
  state.markNotReady();
  expect(state.isReady()).toBe(false);
});
