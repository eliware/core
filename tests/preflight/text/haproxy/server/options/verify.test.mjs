import { expect, test } from "@jest/globals";
import validateVerifyOption from "../../../../../../src/preflight/text/haproxy/server/options/verify.mjs";

test.each([
  ["none", true],
  ["required", true],
  ["optional", true],
  ["bad", false],
])("validates verify value %s", (value, expected) => {
  expect(validateVerifyOption("verify", value)).toBe(expected);
});
