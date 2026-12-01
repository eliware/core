import { expect, test } from "@jest/globals";
import resolveDnsZoneRecordOwner from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/record/owner.mjs";

test("normalizes root, relative, and absolute DNS owners", () => {
  expect(resolveDnsZoneRecordOwner(["@"], "@ IN A", "@", "example.test.")).toEqual({
    omittedOwner: false,
    currentOwner: "@",
    name: "example.test.",
  });
  expect(resolveDnsZoneRecordOwner(["www"], "www IN A", "@", "example.test.")).toEqual({
    omittedOwner: false,
    currentOwner: "www",
    name: "www.example.test.",
  });
  expect(
    resolveDnsZoneRecordOwner(["mail.example.test."], "mail IN MX", "@", "example.test."),
  ).toEqual({
    omittedOwner: false,
    currentOwner: "mail.example.test.",
    name: "mail.example.test.",
  });
});

test("reuses the previous owner when the source line omits it", () => {
  expect(resolveDnsZoneRecordOwner(["TXT"], "  TXT value", "www", "example.test.")).toEqual({
    omittedOwner: true,
    currentOwner: "www",
    name: "www.example.test.",
  });
});
