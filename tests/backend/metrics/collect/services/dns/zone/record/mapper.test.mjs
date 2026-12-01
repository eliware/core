import { expect, test } from "@jest/globals";
import mapDnsZoneRecord from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/record/mapper.mjs";

test("finds record types and their field boundaries", () => {
  expect(
    mapDnsZoneRecord(["@", "IN", "A", "192.0.2.1"], "@ IN A", "@", "example.test."),
  ).toMatchObject({
    record: { type: "A", name: "example.test." },
  });
  expect(
    mapDnsZoneRecord(["www", "IN", "AAAA", "2001:db8::1"], "www IN AAAA", "@", "example.test."),
  ).toMatchObject({ record: { type: "AAAA", name: "www.example.test." } });
});

test("finds omitted-owner records", () => {
  expect(mapDnsZoneRecord(["TXT", "value"], "  TXT value", "www", "example.test.")).toMatchObject({
    currentOwner: "www",
    record: { name: "www.example.test.", type: "TXT" },
  });
});

test("ignores unknown or incomplete record types", () => {
  expect(mapDnsZoneRecord(["owner", "UNKNOWN", "value"], "owner", "@", "example.test.")).toEqual({
    currentOwner: "@",
    typeIndex: -1,
  });
  expect(mapDnsZoneRecord(["owner", "A"], "owner", "@", "example.test.")).toMatchObject({
    typeIndex: 1,
    currentOwner: "@",
  });
});

test("maps parsed fields and record data into a resource record", () => {
  expect(
    mapDnsZoneRecord(["www", "300", "CH", "A", "192.0.2.10"], "www 300 CH A", "@", "example."),
  ).toEqual({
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

test("maps omitted owners and defaults the record class", () => {
  expect(
    mapDnsZoneRecord(["IN", "AAAA", "2001:db8::1"], "  IN AAAA", "host", "example."),
  ).toMatchObject({ record: { name: "host.example.", class: "IN", data: "2001:db8::1" } });
});

test("defaults the class when metadata has no class value", () => {
  expect(
    mapDnsZoneRecord(["www", "300", "XX", "A", "192.0.2.10"], "www 300 XX A", "@", "example."),
  ).toMatchObject({ record: { ttl: "300", class: "IN" } });
});
