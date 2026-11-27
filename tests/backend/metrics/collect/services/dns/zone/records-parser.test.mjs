import { expect, test } from "@jest/globals";
import parseDnsZoneStatements from "../../../../../../../src/backend/metrics/collect/services/dns/zone/records-parser.mjs";

test("tracks owners across parsed records and skips unsupported statements", () => {
  expect(
    parseDnsZoneStatements([
      { line: "www IN A 192.0.2.1", sourceLine: "www IN A", origin: "example." },
      { line: "IN AAAA 2001:db8::1", sourceLine: "  IN AAAA", origin: "example." },
      { line: "unknown value", sourceLine: "unknown value", origin: "example." },
    ]),
  ).toEqual([
    { name: "www.example.", type: "A", ttl: null, class: "IN", data: "192.0.2.1" },
    { name: "www.example.", type: "AAAA", ttl: null, class: "IN", data: "2001:db8::1" },
  ]);
});

test("starts with the zone apex as the current owner", () => {
  expect(
    parseDnsZoneStatements([
      { line: "IN NS ns.example.", sourceLine: "  IN NS", origin: "example." },
    ]),
  ).toEqual([{ name: "example.", type: "NS", ttl: null, class: "IN", data: "ns.example." }]);
});
