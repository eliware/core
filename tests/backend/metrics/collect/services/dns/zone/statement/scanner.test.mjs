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
    depth: 0,
  });
});
