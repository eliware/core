import { expect, jest, test } from "@jest/globals";
const defaultReadDirectory = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({ readdir: defaultReadDirectory }));
const { default: listDnsZoneFiles } =
  await import("../../../../../../../src/backend/metrics/collect/services/dns/zone-files/list.mjs");

test("filters directories and selects all file names", async () => {
  const readDirectory = jest.fn().mockResolvedValue([
    { name: "nested", isDirectory: () => true },
    { name: ".hidden", isDirectory: () => false },
    { name: "zone.db", isDirectory: () => false },
  ]);
  await expect(listDnsZoneFiles("/zones", { readDirectory })).resolves.toEqual([
    ".hidden",
    "zone.db",
  ]);
  expect(readDirectory).toHaveBeenCalledWith("/zones", { withFileTypes: true });
});

test("uses the default directory reader", async () => {
  defaultReadDirectory.mockResolvedValue([]);
  await expect(listDnsZoneFiles("/zones")).resolves.toEqual([]);
  expect(defaultReadDirectory).toHaveBeenCalledWith("/zones", { withFileTypes: true });
});
