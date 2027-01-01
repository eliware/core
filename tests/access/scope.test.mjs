import { test, expect } from "@jest/globals";
import scope from "../../src/access/scope.mjs";
test("limits permissions to the supported list", () => {
  expect(["read", "deploy", "maintenance", "recovery"].every(scope)).toBe(true);
  expect(scope("shell")).toBe(false);
});
