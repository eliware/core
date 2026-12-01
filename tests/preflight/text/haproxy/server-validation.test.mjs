import { expect, test } from "@jest/globals";
import validateServerDirective from "../../../../src/preflight/text/haproxy/server-validation.mjs";

test.each([
  ["mode http", null],
  ["server app 127.0.0.1:80", true],
  ["server app bad..host:80", false],
])("validates server directives %s", (value, result) => {
  expect(validateServerDirective(value)).toBe(result);
});
