import { expect, test } from "@jest/globals";
import scanDnsZoneStatementLines from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/statement/scanner.mjs";

test("tracks parenthesis depth across cleaned statement lines", () => {
  expect(scanDnsZoneStatementLines("@ IN SOA ns.example. ( ; start\n  1 2 )\n\n")).toEqual({
    lines: [
      {
        line: "@ IN SOA ns.example. ( 1 2 )",
        sourceLine: "@ IN SOA ns.example. ( ; start",
      },
    ],
    errors: [],
  });
});

test("returns scan errors without applying zone-specific policy", () => {
  expect(scanDnsZoneStatementLines(")\n").errors).toEqual([
    { line: 1, message: "record parentheses are not balanced." },
  ]);
});
