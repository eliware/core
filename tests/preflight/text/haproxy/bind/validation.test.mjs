import { expect, test } from "@jest/globals";
import validateBindDirective from "../../../../../src/preflight/text/haproxy/bind/validation.mjs";

test.each([
  ["mode http", null],
  ["bind", false],
  ["bind :443", true],
])("validates bind directives %s", (value, result) => {
  expect(validateBindDirective(value)).toBe(result);
});
