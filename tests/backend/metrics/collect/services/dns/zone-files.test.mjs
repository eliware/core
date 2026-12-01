import { expect, jest, test } from "@jest/globals";
const defaultReadDirectory = jest.fn().mockResolvedValue([]);
const defaultReadFile = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({
  readdir: defaultReadDirectory,
  readFile: defaultReadFile,
}));
const { default: readDnsZoneFiles } =
  await import("../../../../../../src/backend/metrics/collect/services/dns/zone-files.mjs");

test("uses default file readers for an empty zone directory", async () => {
  await expect(readDnsZoneFiles("/zones")).resolves.toEqual([]);
  expect(defaultReadDirectory).toHaveBeenCalledWith("/zones");
});

test("filters and selects zone files before reading their contents", async () => {
  const readDirectory = jest.fn().mockResolvedValue([
    { name: "nested", isDirectory: () => true },
    { name: "hidden", isDirectory: () => false },
    { name: "zone.db", isDirectory: () => false },
  ]);
  const readFile = jest.fn().mockResolvedValue("zone contents");

  await expect(readDnsZoneFiles("/zones", { readDirectory, readFile })).resolves.toEqual([
    { fileName: "hidden", content: "zone contents" },
    { fileName: "zone.db", content: "zone contents" },
  ]);
  expect(readFile).toHaveBeenCalledTimes(2);
});
