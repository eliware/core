import { expect, test } from "@jest/globals";
import scanDnsZoneRecords from "../../../../src/dns/zone/record/scanner.mjs";

test("scans complete records and preserves omitted-owner metadata", () => {
  expect(scanDnsZoneRecords("@ IN NS ns.test.\n  IN A 192.0.2.1\n")).toEqual({
    errors: [],
    records: [
      { tokens: ["@", "IN", "NS", "ns.test."], line: 1, pendingOwnerOmitted: false },
      { tokens: ["IN", "A", "192.0.2.1"], line: 2, pendingOwnerOmitted: true },
    ],
  });
});

test("reports malformed and unfinished records without file-specific formatting", () => {
  expect(scanDnsZoneRecords(")\n@ IN SOA ns.test. (\n").errors).toEqual([
    { line: 1, message: "record parentheses are not balanced." },
    { line: null, message: "record parentheses are not balanced." },
  ]);
});
