import { expect, test } from "@jest/globals";
import scanDnsZoneStatements from "../../../../src/dns/zone/scan/statements.mjs";

test("assembles multiline statements and preserves the first source line", () => {
  expect(scanDnsZoneStatements("@ IN SOA ns.example. (\n1 2 )\n")).toEqual({
    errors: [],
    statements: [
      {
        line: "@ IN SOA ns.example. ( 1 2 )",
        sourceLine: "@ IN SOA ns.example. (",
        lineNumber: 1,
      },
    ],
  });
});

test("reports unmatched closing and unfinished parentheses", () => {
  expect(scanDnsZoneStatements(")\n@ IN SOA ns.example. (\n").errors).toEqual([
    { line: 1, message: "record parentheses are not balanced." },
    { line: null, message: "record parentheses are not balanced." },
  ]);
});
