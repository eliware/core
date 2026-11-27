import { expect, test } from "@jest/globals";
import mapDnsZoneRecord from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/record/mapper.mjs";

test("maps parsed fields and record data into a resource record", () => {
  expect(
    mapDnsZoneRecord(["www", "300", "CH", "A", "192.0.2.10"], {
      currentOwner: "www",
      name: "www.example.",
      type: "A",
      typeIndex: 3,
      omittedOwner: false,
    }),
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
    mapDnsZoneRecord(["IN", "AAAA", "2001:db8::1"], {
      currentOwner: "host",
      name: "host.example.",
      type: "AAAA",
      typeIndex: 1,
      omittedOwner: true,
    }),
  ).toMatchObject({ record: { name: "host.example.", class: "IN", data: "2001:db8::1" } });
});

test("defaults the class when metadata has no class value", () => {
  expect(
    mapDnsZoneRecord(["www", "300", "XX", "A", "192.0.2.10"], {
      currentOwner: "www",
      name: "www.example.",
      type: "A",
      typeIndex: 3,
      omittedOwner: false,
    }),
  ).toMatchObject({ record: { ttl: "300", class: "IN" } });
});
