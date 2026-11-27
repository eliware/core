import { expect, test } from "@jest/globals";
import parseDnsZoneRecords from "../../../../../../../src/backend/metrics/collect/services/dns/zone/parser.mjs";

test("coordinates zone statements, origins, and records", () => {
  const result = parseDnsZoneRecords(
    "\uFEFF$ORIGIN example.test.\n@ IN SOA ns.example.test. hostmaster.example.test. (\n  1 3600 )\n@ IN NS ns.example.test.",
    "db.example.test",
  );
  expect(result.origin).toBe("example.test.");
  expect(result.records.map(({ name, type }) => ({ name, type }))).toEqual([
    { name: "example.test.", type: "SOA" },
    { name: "example.test.", type: "NS" },
  ]);
  expect(result.records[0].data).toContain("1 3600");
});

test("rejects an unfinished zone statement", () => {
  expect(() =>
    parseDnsZoneRecords("@ IN SOA ns.example. host.example. (\n  1 3600", "db.zone"),
  ).toThrow("Unbalanced parentheses in DNS zone file.");
});
