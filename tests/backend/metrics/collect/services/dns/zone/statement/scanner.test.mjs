import { expect, test } from "@jest/globals";
import scanDnsZoneStatementLines from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/statement/scanner.mjs";

test("removes comments and tracks multiline parentheses", () => {
  expect(scanDnsZoneStatementLines("\uFEFF@ IN SOA ns.example. ( ; start\n  1 2 )\n\n")).toEqual({
    lines: [
      { line: "@ IN SOA ns.example. (", sourceLine: "@ IN SOA ns.example. ( ; start", depth: 1 },
      { line: "1 2 )", sourceLine: "  1 2 )", depth: 0 },
    ],
    depth: 0,
  });
});

test("ignores blank lines and tracks quoted parentheses literally", () => {
  expect(scanDnsZoneStatementLines('@ IN TXT "literal ( value" ; comment\n')).toEqual({
    lines: [
      {
        line: '@ IN TXT "literal ( value"',
        sourceLine: '@ IN TXT "literal ( value" ; comment',
        depth: 0,
      },
    ],
    depth: 0,
  });
});
