import { expect, test } from "@jest/globals";
import scanValidatedDnsZoneStatements from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/statement/validated-scanner.mjs";

test("returns valid zone statements", () => {
  expect(scanValidatedDnsZoneStatements("@ IN A 192.0.2.1\n")).toEqual([
    { line: "@ IN A 192.0.2.1", sourceLine: "@ IN A 192.0.2.1" },
  ]);
});

test("rejects unbalanced zone parentheses", () => {
  expect(() => scanValidatedDnsZoneStatements(")\n")).toThrow(
    "Unbalanced parentheses in DNS zone file.",
  );
});
