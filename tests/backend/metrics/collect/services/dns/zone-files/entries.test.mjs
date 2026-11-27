import { expect, test } from "@jest/globals";
import selectDnsZoneFileEntries from "../../../../../../../src/backend/metrics/collect/services/dns/zone-files/entries.mjs";

test("selects visible files and skips directories", () => {
  expect(
    selectDnsZoneFileEntries([
      "zone.db",
      "",
      ".hidden",
      { name: "nested", isDirectory: () => true },
      { name: "other.zone", isDirectory: () => false },
    ]),
  ).toEqual(["zone.db", "other.zone"]);
});
