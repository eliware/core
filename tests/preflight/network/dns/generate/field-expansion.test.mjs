import { expect, test } from "@jest/globals";
import expandGenerateField from "../../../../../src/preflight/network/dns/generate/field-expansion.mjs";

test.each([
  ["host$.example.", "host1.example."],
  ["192.0.2.${-1,2,d}", "192.0.2.1"],
  ["literal", "literal"],
])("expands generate field %s", (field, expected) => {
  expect(expandGenerateField(field)).toBe(expected);
});
