import { expect, test } from "@jest/globals";
import validatePortOption from "../../../../../../src/preflight/text/haproxy/server/options/port.mjs";

test.each([
  ["port", "1", true],
  ["agent-port", "65535", true],
  ["port", "0", false],
  ["port", "65536", false],
  ["port", "1.5", false],
  ["inter", "443", null],
])("validates port option %s", (option, value, expected) => {
  expect(validatePortOption(option, value)).toBe(expected);
});
