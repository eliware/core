import { expect, jest, test } from "@jest/globals";
import { join } from "node:path";
const defaultReadDirectory = jest
  .fn()
  .mockResolvedValue([{ name: "zone.db", isDirectory: () => false }]);
const defaultReadFile = jest.fn().mockResolvedValue("zone contents");
jest.unstable_mockModule("node:fs/promises", () => ({
  readdir: defaultReadDirectory,
  readFile: defaultReadFile,
}));
const { default: readDnsZoneFiles } =
  await import("../../../../../../src/backend/metrics/collect/services/dns/zone-files.mjs");

test("uses default file readers to filter and read zone files", async () => {
  await expect(readDnsZoneFiles("/zones")).resolves.toEqual([
    { fileName: "zone.db", content: "zone contents" },
  ]);
  expect(defaultReadDirectory).toHaveBeenCalledWith("/zones");
  expect(defaultReadFile).toHaveBeenCalledWith(join("/zones", "zone.db"), "utf8");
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
