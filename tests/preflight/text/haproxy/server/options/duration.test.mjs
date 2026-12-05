import { expect, test } from "@jest/globals";
import validateDurationOption from "../../../../../../src/preflight/text/haproxy/server/options/duration.mjs";

test.each([
  ["inter", "2s", true],
  ["slowstart", "100ms", true],
  ["inter", "", false],
  ["inter", "soon", false],
  ["fall", "2s", null],
])("validates duration option %s", (option, value, expected) => {
  expect(validateDurationOption(option, value)).toBe(expected);
});
