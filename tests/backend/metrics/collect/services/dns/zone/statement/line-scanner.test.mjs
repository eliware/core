import { expect, test } from "@jest/globals";
import scanDnsZoneStatementLines from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/statement/line-scanner.mjs";

test("scans DNS lines and preserves scanner positions", () => {
  expect(scanDnsZoneStatementLines("\uFEFF@ IN SOA ns.example. ( ; start\n\n  1 2 )\n")).toEqual([
    {
      line: "@ IN SOA ns.example. (",
      sourceLine: "@ IN SOA ns.example. ( ; start",
      lineNumber: 1,
      parenthesisDelta: 1,
    },
    { line: "", sourceLine: "", lineNumber: 2, parenthesisDelta: 0 },
    { line: "1 2 )", sourceLine: "  1 2 )", lineNumber: 3, parenthesisDelta: -1 },
    { line: "", sourceLine: "", lineNumber: 4, parenthesisDelta: 0 },
  ]);
});

test("ignores parentheses inside quoted record data", () => {
  expect(scanDnsZoneStatementLines('@ IN TXT "literal ( value" ; comment')).toEqual([
    {
      line: '@ IN TXT "literal ( value"',
      lineNumber: 1,
      sourceLine: '@ IN TXT "literal ( value" ; comment',
      parenthesisDelta: 0,
    },
  ]);
});
