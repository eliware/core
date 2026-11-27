import { expect, test } from "@jest/globals";
import parseDnsZoneRecords from "../../../../../src/preflight/network/dns/zone/parser.mjs";

test("scans records and counts SOA and NS records", () => {
  expect(
    parseDnsZoneRecords(
      "test.zone",
      "@ IN SOA ns.test. host.test. (1 3600 600 86400 300)\n@ IN NS ns.test.\n",
    ),
  ).toEqual({ errors: [], soa: 1, nameservers: 1 });
});

test("inherits an omitted record owner", () => {
  const result = parseDnsZoneRecords(
    "test.zone",
    "@ IN SOA ns.test. host.test. (1 3600 600 86400 300)\n@ IN NS ns.test.\n  IN A 192.0.2.1\n",
  );

  expect(result.errors).toEqual([]);
  expect(result.soa).toBe(1);
  expect(result.nameservers).toBe(1);
});

test("handles an indented directive and a multiline record", () => {
  const zone =
    "  $TTL 1h\n@ IN SOA ns.test. host.test. (\n1 3600 600 86400 300 )\n@ IN NS ns.test.\n";

  expect(parseDnsZoneRecords("test.zone", zone)).toEqual({ errors: [], soa: 1, nameservers: 1 });
});

test("handles an indented first record without a previous owner", () => {
  expect(parseDnsZoneRecords("test.zone", "  @ IN A 192.0.2.1\n").errors).toEqual([]);
});

test("keeps quoted comments and parentheses in TXT data", () => {
  const zone =
    '@ IN SOA ns.test. host.test. (1 3600 600 86400 300)\n@ IN NS ns.test.\n@ IN TXT "part; two (three)" ; comment\n';

  expect(parseDnsZoneRecords("test.zone", zone).errors).toEqual([]);
});

test.each([
  [")\n", "record parentheses are not balanced"],
  ["@ IN SOA ns.test. host.test. (1\n", "record parentheses are not balanced"],
  ["@ IN A nope\n", "invalid address"],
])("reports invalid zone content %j", (zone, message) => {
  expect(parseDnsZoneRecords("test.zone", zone).errors.join(" ")).toContain(message);
});

test("validates standard directives and rejects malformed directives", () => {
  const valid = "$ORIGIN example.test.\n$TTL 1h\n$INCLUDE child.zone\n";

  expect(parseDnsZoneRecords("test.zone", valid).errors).toEqual([]);
  expect(parseDnsZoneRecords("test.zone", "$UNKNOWN value\n").errors.join(" ")).toContain(
    "invalid DNS directive $UNKNOWN",
  );
});
