import { expect, test } from "@jest/globals";
import scanDnsZoneRecords from "../../../../../src/preflight/network/dns/zone/scanner.mjs";

test("scans complete records and preserves omitted-owner metadata", () => {
  expect(scanDnsZoneRecords("test.zone", "@ IN NS ns.test.\n  IN A 192.0.2.1\n")).toEqual({
    errors: [],
    records: [
      { tokens: ["@", "IN", "NS", "ns.test."], line: 1, pendingOwnerOmitted: false },
      { tokens: ["IN", "A", "192.0.2.1"], line: 2, pendingOwnerOmitted: true },
    ],
  });
});

test("reports malformed and unfinished records", () => {
  expect(scanDnsZoneRecords("test.zone", ")\n@ IN SOA ns.test. (\n").errors).toEqual([
    "FAIL test.zone:1: record parentheses are not balanced.",
    "FAIL test.zone: record parentheses are not balanced.",
  ]);
});
