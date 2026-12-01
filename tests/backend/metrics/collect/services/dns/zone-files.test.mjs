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
