import { expect, test } from "@jest/globals";
import parseDnsZoneRecords from "../../../../../../../src/backend/metrics/collect/services/dns/zone/parser.mjs";

test("parses origins, records, multiline data, and comments", () => {
  const result = parseDnsZoneRecords(
    [
      "$ORIGIN example.test.",
      "$TTL 3600",
      "@ IN SOA ns.example.test. hostmaster.example.test. (",
      "  2026112601 3600 600 604800 300 )",
      "mail 300 IN MX (",
      "  10 mx.example.test. )",
      "@ 300 IN NS ns.example.test.",
      "ns.example.test. IN NS ns.example.test.",
      "www 60 IN A 192.0.2.10 ; edge address",
      'txt IN TXT "semi;colon stays" ; comment ends here',
      "  IN AAAA 2001:db8::10",
      "broken IN A",
      "unsupported value",
    ].join("\n"),
    "db.example.test",
  );
  expect(result.origin).toBe("example.test.");
  expect(result.records).toEqual([
    {
      name: "example.test.",
      type: "SOA",
      ttl: null,
      class: "IN",
      data: "ns.example.test. hostmaster.example.test. 2026112601 3600 600 604800 300",
    },
    {
      name: "mail.example.test.",
      type: "MX",
      ttl: "300",
      class: "IN",
      data: "10 mx.example.test.",
    },
    { name: "example.test.", type: "NS", ttl: "300", class: "IN", data: "ns.example.test." },
    {
      name: "ns.example.test.",
      type: "NS",
      ttl: null,
      class: "IN",
      data: "ns.example.test.",
    },
    { name: "www.example.test.", type: "A", ttl: "60", class: "IN", data: "192.0.2.10" },
    {
      name: "txt.example.test.",
      type: "TXT",
      ttl: null,
      class: "IN",
      data: '"semi;colon stays"',
    },
    { name: "txt.example.test.", type: "AAAA", ttl: null, class: "IN", data: "2001:db8::10" },
  ]);
});

test("uses a file origin and supports escaped quotes and alternate record classes", () => {
  const result = parseDnsZoneRecords(
    'host TXT "a \\"quoted\\" value"; comment\n@ CH NS ns.example.\n',
    "example.zone",
  );
  expect(result.origin).toBe("example.");
  expect(result.records).toEqual([
    { name: "host.example.", type: "TXT", ttl: null, class: "IN", data: '"a \\"quoted\\" value"' },
    { name: "example.", type: "NS", ttl: null, class: "CH", data: "ns.example." },
  ]);
});

test("parses quoted fields and grouped records with the shared DNS tokenizer", () => {
  const { records } = parseDnsZoneRecords(
    '@ IN SOA ns.example. host.example. ( 1 3600 )\ntxt IN TXT "a \\"quoted\\" value"',
    "example.zone",
  );
  expect(records.map(({ data }) => data)).toEqual([
    "ns.example. host.example. 1 3600",
    '"a \\"quoted\\" value"',
  ]);
});

test("ignores parentheses inside quoted record data", () => {
  const { records } = parseDnsZoneRecords(
    'txt IN TXT "opening ( and closing )"\nwww IN A 192.0.2.1',
    "example.zone",
  );
  expect(records.map(({ name, type }) => ({ name, type }))).toEqual([
    { name: "txt.example.", type: "TXT" },
    { name: "www.example.", type: "A" },
  ]);
});

test("rejects a zone file with an unfinished record", () => {
  expect(() =>
    parseDnsZoneRecords("@ IN SOA ns.example. host.example. (\n  1 3600", "example.zone"),
  ).toThrow("Unbalanced parentheses in DNS zone file.");
});
