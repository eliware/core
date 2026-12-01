import { expect, test } from "@jest/globals";
import readDnsZoneRecordFields from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/record/fields.mjs";

test("finds record types and metadata boundaries", () => {
  expect(readDnsZoneRecordFields(["@", "300", "CH", "A", "192.0.2.1"], "@ 300 CH A")).toEqual({
    omittedOwner: false,
    typeIndex: 3,
    type: "A",
    ttl: "300",
    class: "CH",
    data: "192.0.2.1",
  });
});

test("finds types after an omitted owner and defaults the record class", () => {
  expect(readDnsZoneRecordFields(["IN", "AAAA", "2001:db8::1"], "  IN AAAA")).toMatchObject({
    omittedOwner: true,
    typeIndex: 1,
    type: "AAAA",
    ttl: null,
    class: "IN",
  });
});

test("ignores unknown or incomplete record types", () => {
  expect(readDnsZoneRecordFields(["owner", "UNKNOWN", "value"], "owner")).toEqual({
    typeIndex: -1,
  });
  expect(readDnsZoneRecordFields(["owner", "A"], "owner")).toEqual({ typeIndex: 1 });
});

test("defaults to class IN when metadata has no supported class", () => {
  expect(
    readDnsZoneRecordFields(["www", "300", "XX", "A", "192.0.2.1"], "www 300 XX A"),
  ).toMatchObject({ type: "A", ttl: "300", class: "IN" });
});
