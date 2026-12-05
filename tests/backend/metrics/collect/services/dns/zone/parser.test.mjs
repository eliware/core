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

test("keeps each record under the origin active when its statement is read", () => {
  const result = parseDnsZoneRecords(
    "$ORIGIN first.test.\nwww IN A 192.0.2.1\n$ORIGIN second.test.\nwww IN A 192.0.2.2",
    "db.example.test",
  );

  expect(result.origin).toBe("second.test.");
  expect(result.records.map(({ name }) => name)).toEqual(["www.first.test.", "www.second.test."]);
});

test("keeps an absolute owner when the next record omits its owner", () => {
  const result = parseDnsZoneRecords(
    '$ORIGIN example.test.\nmail.example.test. IN MX 10 mail.example.test.\n  IN TXT "value"',
    "db.example.test",
  );

  expect(result.records.map(({ name }) => name)).toEqual([
    "mail.example.test.",
    "mail.example.test.",
  ]);
});

test("rejects an unfinished zone statement", () => {
  expect(() =>
    parseDnsZoneRecords("@ IN SOA ns.example. host.example. (\n  1 3600", "db.zone"),
  ).toThrow("Unbalanced parentheses in DNS zone file.");
});
