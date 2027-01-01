import { test, expect, jest } from "@jest/globals";
import check from "../../src/sops/index-check.mjs";
test("checks the staged version", () => {
  const run = jest.fn().mockReturnValueOnce("a.txt\0").mockReturnValueOnce("token=synthetic");
  expect(() => check(run)).toThrow();
  expect(run.mock.calls[1][1]).toEqual(["show", ":a.txt"]);
});
