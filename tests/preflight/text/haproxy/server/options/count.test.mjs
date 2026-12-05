import { expect, test } from "@jest/globals";
import validateCountOption from "../../../../../../src/preflight/text/haproxy/server/options/count.mjs";

test.each([
  ["fall", "3", true],
  ["weight", "0", true],
  ["fall", "many", false],
  ["inter", "3", null],
])("validates count option %s", (option, value, expected) => {
  expect(validateCountOption(option, value)).toBe(expected);
});
