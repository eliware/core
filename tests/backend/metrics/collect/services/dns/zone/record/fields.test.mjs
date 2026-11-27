import { expect, test } from "@jest/globals";
import readDnsZoneRecordFields from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/record/fields.mjs";

test("finds record types and normalizes relative and absolute owners", () => {
  expect(
    readDnsZoneRecordFields(["@", "IN", "A", "192.0.2.1"], "@ IN A", "@", "example.test."),
  ).toMatchObject({ type: "A", name: "example.test.", currentOwner: "@" });
  expect(
    readDnsZoneRecordFields(
      ["www", "IN", "AAAA", "2001:db8::1"],
      "www IN AAAA",
      "@",
      "example.test.",
    ),
  ).toMatchObject({ type: "AAAA", name: "www.example.test.", currentOwner: "www" });
  expect(
    readDnsZoneRecordFields(
      ["mail.example.test.", "IN", "MX", "10", "mail"],
      "mail",
      "@",
      "example.test.",
    ),
  ).toMatchObject({ name: "mail.example.test." });
});

test("reuses an omitted owner and ignores unknown or incomplete record types", () => {
  expect(
    readDnsZoneRecordFields(["TXT", "value"], "  TXT value", "www", "example.test."),
  ).toMatchObject({ name: "www.example.test.", currentOwner: "www" });
  expect(
    readDnsZoneRecordFields(["owner", "UNKNOWN", "value"], "owner", "@", "example.test."),
  ).toEqual({ currentOwner: "@", typeIndex: -1 });
  expect(readDnsZoneRecordFields(["owner", "A"], "owner", "@", "example.test.")).toMatchObject({
    typeIndex: 1,
    currentOwner: "@",
  });
});
