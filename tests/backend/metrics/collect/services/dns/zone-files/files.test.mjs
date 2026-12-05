import { expect, test } from "@jest/globals";
import filterDnsZoneFiles from "../../../../../../../src/backend/metrics/collect/services/dns/zone-files/files.mjs";

test("filters directory entries while preserving files", () => {
  const directory = { name: "nested", isDirectory: () => true };
  const file = { name: "zone.db", isDirectory: () => false };
  const link = { name: "linked.zone", isDirectory: () => false, isSymbolicLink: () => true };
  expect(filterDnsZoneFiles(["plain.zone", directory, file, link])).toEqual(["plain.zone", file]);
});

test("keeps string entries and entries without directory metadata", () => {
  const entry = { name: "zone.db" };
  expect(filterDnsZoneFiles(["plain.zone", entry])).toEqual(["plain.zone", entry]);
});
