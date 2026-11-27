import { expect, test } from "@jest/globals";
import parseDnsZoneRecord from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/record/parser.mjs";

test("parses owners, record types, TTL, class, and data", () => {
  expect(parseDnsZoneRecord("www 300 CH A 192.0.2.10", "www 300 CH A", "@", "example.")).toEqual({
    currentOwner: "www",
    record: {
      name: "www.example.",
      type: "A",
      ttl: "300",
      class: "CH",
      data: "192.0.2.10",
    },
  });
});

test("uses the previous owner for omitted owners and ignores unsupported records", () => {
  expect(parseDnsZoneRecord("IN AAAA 2001:db8::1", "  IN AAAA", "host", "example.")).toEqual({
    currentOwner: "host",
    record: {
      name: "host.example.",
      type: "AAAA",
      ttl: null,
      class: "IN",
      data: "2001:db8::1",
    },
  });
  expect(parseDnsZoneRecord("unknown value", "unknown value", "@", "example.")).toEqual({
    currentOwner: "@",
  });
});
