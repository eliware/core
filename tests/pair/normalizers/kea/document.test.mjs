import { expect, test } from "@jest/globals";
import transformKeaDocument from "../../../../src/pair/normalizers/kea/document.mjs";

test("parses JSONC documents and serializes normalized JSON", () => {
  expect(
    transformKeaDocument('{ "Dhcp4": {} } // config\n', (document) => {
      document.normalized = true;
    }),
  ).toBe('{\n  "Dhcp4": {},\n  "normalized": true\n}');
});
