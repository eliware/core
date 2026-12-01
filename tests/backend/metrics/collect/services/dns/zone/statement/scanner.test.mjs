import { expect, test } from "@jest/globals";
import scanDnsZoneStatementLines from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/statement/scanner.mjs";

test("tracks parenthesis depth across cleaned statement lines", () => {
  expect(scanDnsZoneStatementLines("@ IN SOA ns.example. ( ; start\n  1 2 )\n\n")).toEqual({
    lines: [
      { line: "@ IN SOA ns.example. (", sourceLine: "@ IN SOA ns.example. ( ; start", depth: 1 },
      { line: "1 2 )", sourceLine: "  1 2 )", depth: 0 },
    ],
    depth: 0,
  });
});
