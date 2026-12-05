import { expect, test } from "@jest/globals";
import resolveDnsZoneRecordOwnerFields from "../../../../../../../../../src/backend/metrics/collect/services/dns/zone/record/owner/fields.mjs";

test("resolves the owner fields for an omitted owner", () => {
  expect(resolveDnsZoneRecordOwnerFields(["IN", "A"], "  IN A", "www", "example.test.")).toEqual({
    omittedOwner: true,
    currentOwner: "www",
    name: "www.example.test.",
  });
});
