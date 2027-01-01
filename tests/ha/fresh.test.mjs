import { test, expect } from "@jest/globals";
import fresh from "../../src/ha/fresh.mjs";
import fixture from "../../test-fixtures/credentials.mjs";
test("checks the election window for the current process", () => {
  const { fs, records } = fixture();
  const check = (seconds) => fresh(fs, "edge", "11", () => seconds);
  expect(check(3)).toBe(false);
  records.set(
    "/run/core-election-edge.11.json",
    JSON.stringify({ signature: "[0,0,2]", since: 1000, last: 3000 }),
  );
  expect(check(3)).toBe(true);
  expect(check(9)).toBe(false);
});
