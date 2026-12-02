import { expect, jest, test } from "@jest/globals";
const defaultReadDirectory = jest.fn();
const defaultReadFile = jest.fn();
const defaultRealPath = jest.fn(async (path) => path);
jest.unstable_mockModule("node:fs/promises", () => ({
  readdir: defaultReadDirectory,
  readFile: defaultReadFile,
  realpath: defaultRealPath,
}));
const { default: readDnsZoneFiles } =
  await import("../../../../../../src/backend/metrics/collect/services/dns/zone-files.mjs");

test("coordinates directory listing and selected file reads", async () => {
  const readDirectory = jest
    .fn()
    .mockResolvedValue([{ name: "zone.db", isDirectory: () => false }]);
  const readFile = jest.fn().mockResolvedValue("zone contents");
  const realPath = jest.fn(async (path) => path);

  await expect(readDnsZoneFiles("/zones", { readDirectory, readFile, realPath })).resolves.toEqual([
    { fileName: "zone.db", content: "zone contents" },
  ]);
  expect(readDirectory).toHaveBeenCalledWith("/zones", { withFileTypes: true });
  expect(readFile).toHaveBeenCalledWith(expect.stringMatching(/zone\.db/u), "utf8");
  expect(readFile).toHaveBeenCalledTimes(1);
  expect(realPath).toHaveBeenCalledTimes(2);
});

test("uses default dependencies for directory listing and file reads", async () => {
  defaultReadDirectory.mockResolvedValue([{ name: "zone.db", isDirectory: () => false }]);
  defaultReadFile.mockResolvedValue("zone contents");
  await expect(readDnsZoneFiles("/zones")).resolves.toEqual([
    { fileName: "zone.db", content: "zone contents" },
  ]);
});
