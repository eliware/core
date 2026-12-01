import { expect, test } from "@jest/globals";
import scanDnsZoneStatementLines from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/statement/line-scanner.mjs";

test("cleans DNS statement lines and omits comments and blanks", () => {
  expect(scanDnsZoneStatementLines("\uFEFF@ IN SOA ns.example. ( ; start\n\n  1 2 )\n")).toEqual([
    {
      line: "@ IN SOA ns.example. (",
      sourceLine: "@ IN SOA ns.example. ( ; start",
      parenthesisDelta: 1,
    },
    { line: "1 2 )", sourceLine: "  1 2 )", parenthesisDelta: -1 },
  ]);
});

test("ignores parentheses inside quoted record data", () => {
  expect(scanDnsZoneStatementLines('@ IN TXT "literal ( value" ; comment')).toEqual([
    {
      line: '@ IN TXT "literal ( value"',
      sourceLine: '@ IN TXT "literal ( value" ; comment',
      parenthesisDelta: 0,
    },
  ]);
});
