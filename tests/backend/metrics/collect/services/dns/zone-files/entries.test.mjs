import { expect, test } from "@jest/globals";
import selectDnsZoneFileEntries from "../../../../../../../src/backend/metrics/collect/services/dns/zone-files/entries.mjs";

test("selects filenames and leaves directory filtering to the reader", () => {
  expect(
    selectDnsZoneFileEntries([
      "zone.db",
      "",
      ".hidden",
      { name: "nested", isDirectory: () => true },
      { name: "other.zone", isDirectory: () => false },
    ]),
  ).toEqual(["zone.db", ".hidden", "nested", "other.zone"]);
});
