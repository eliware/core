import { expect, jest, test } from "@jest/globals";
const defaultReadDirectory = jest.fn();
const defaultReadFile = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({
  readdir: defaultReadDirectory,
  readFile: defaultReadFile,
}));
const { default: readDnsZoneFiles } =
  await import("../../../../../../src/backend/metrics/collect/services/dns/zone-files.mjs");

test("coordinates directory listing and selected file reads", async () => {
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
  expect(readDirectory).toHaveBeenCalledWith("/zones");
  expect(readFile).toHaveBeenCalledTimes(2);
});

test("uses default dependencies for directory listing and file reads", async () => {
  defaultReadDirectory.mockResolvedValue([{ name: "zone.db", isDirectory: () => false }]);
  defaultReadFile.mockResolvedValue("zone contents");
  await expect(readDnsZoneFiles("/zones")).resolves.toEqual([
    { fileName: "zone.db", content: "zone contents" },
  ]);
});
