import { test, expect } from "@jest/globals";
import fixture from "../../test-fixtures/credentials.mjs";
import stable from "../../src/election/stable.mjs";

test("measures continuous samples separately for each group", () => {
  const { fs } = fixture();
  const sample = (time, group = "edge", policy = "a") => stable(fs, group, 3, policy, time);
  expect(sample(1000)).toBe(false);
  expect(sample(3999)).toBe(false);
  expect(sample(4000)).toBe(true);
  expect(sample(4000, "second")).toBe(false);
  expect(sample(9001)).toBe(false);
  expect(sample(12001)).toBe(true);
  expect(sample(12002, "edge", "b")).toBe(false);
  expect(sample(1000, "edge", "b")).toBe(false);
});
