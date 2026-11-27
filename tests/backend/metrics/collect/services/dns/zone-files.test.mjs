import { expect, jest, test } from "@jest/globals";
import { join } from "node:path";
const defaultReadDirectory = jest.fn().mockResolvedValue([]);
const defaultReadFile = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({
  readdir: defaultReadDirectory,
  readFile: defaultReadFile,
}));
const { default: readDnsZoneFiles } =
  await import("../../../../../../src/backend/metrics/collect/services/dns/zone-files.mjs");

test("filters hidden files and directories while reading regular files", async () => {
  const readDirectory = jest
    .fn()
    .mockResolvedValue([
      "",
      ".hidden",
      { name: "subdir", isDirectory: () => true },
      { name: "zone.db", isDirectory: () => false },
    ]);
  const readFile = jest.fn().mockResolvedValue("zone contents");
  await expect(readDnsZoneFiles("/zones", { readDirectory, readFile })).resolves.toEqual([
    { fileName: "zone.db", content: "zone contents" },
  ]);
  expect(readFile).toHaveBeenCalledWith(join("/zones", "zone.db"), "utf8");
});

test("uses default file readers for an empty zone directory", async () => {
  await expect(readDnsZoneFiles("/zones")).resolves.toEqual([]);
  expect(defaultReadDirectory).toHaveBeenCalledWith("/zones");
});
