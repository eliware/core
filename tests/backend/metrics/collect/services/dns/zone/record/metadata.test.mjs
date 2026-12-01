import { expect, test } from "@jest/globals";
import readDnsZoneRecordMetadata from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/record/metadata.mjs";

test("finds record type and metadata after an omitted owner", () => {
  expect(readDnsZoneRecordMetadata(["IN", "AAAA", "2001:db8::1"], "  IN AAAA")).toEqual({
    omittedOwner: true,
    typeIndex: 1,
    type: "AAAA",
    ttl: null,
    class: "IN",
  });
});

test("reads the TTL and explicit class from record metadata", () => {
  expect(
    readDnsZoneRecordMetadata(["@", "300", "CH", "A", "192.0.2.1"], "@ 300 CH A"),
  ).toMatchObject({
    ttl: "300",
    class: "CH",
  });
});

test("defaults the class when metadata has no supported class", () => {
  expect(
    readDnsZoneRecordMetadata(["www", "300", "XX", "A", "192.0.2.1"], "www 300 XX A"),
  ).toMatchObject({
    class: "IN",
  });
});

test("returns an incomplete record type boundary", () => {
  expect(readDnsZoneRecordMetadata(["owner", "A"], "owner")).toEqual({ typeIndex: 1 });
});

test("returns no type boundary for unknown records", () => {
  expect(readDnsZoneRecordMetadata(["owner", "UNKNOWN", "value"], "owner")).toEqual({
    typeIndex: -1,
  });
});
