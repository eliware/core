import { expect, test } from "@jest/globals";
import readDnsZoneRecordFields from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/record/fields.mjs";

test("finds record types and their field boundaries", () => {
  expect(
    readDnsZoneRecordFields(["@", "IN", "A", "192.0.2.1"], "@ IN A", "@", "example.test."),
  ).toMatchObject({ type: "A", typeIndex: 2, omittedOwner: false });
  expect(
    readDnsZoneRecordFields(
      ["www", "IN", "AAAA", "2001:db8::1"],
      "www IN AAAA",
      "@",
      "example.test.",
    ),
  ).toMatchObject({ type: "AAAA", typeIndex: 2, omittedOwner: false });
});

test("finds omitted-owner records and ignores unknown or incomplete types", () => {
  expect(
    readDnsZoneRecordFields(["TXT", "value"], "  TXT value", "www", "example.test."),
  ).toMatchObject({ type: "TXT", typeIndex: 0, omittedOwner: true });
  expect(
    readDnsZoneRecordFields(["owner", "UNKNOWN", "value"], "owner", "@", "example.test."),
  ).toEqual({ currentOwner: "@", typeIndex: -1 });
  expect(readDnsZoneRecordFields(["owner", "A"], "owner", "@", "example.test.")).toMatchObject({
    typeIndex: 1,
    currentOwner: "@",
  });
});
