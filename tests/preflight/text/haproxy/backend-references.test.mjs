import { expect, test } from "@jest/globals";
import extractBackendReference from "../../../../src/preflight/text/haproxy/backend-references.mjs";

test.each([
  ["default_backend app", "app"],
  ["use_backend app if is_api", "app"],
  ["mode http", null],
])("extracts a backend reference from %s", (value, reference) => {
  expect(extractBackendReference(value)).toBe(reference);
});
