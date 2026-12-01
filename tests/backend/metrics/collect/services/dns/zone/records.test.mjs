import { expect, jest, test } from "@jest/globals";

const readDirectory = jest.fn();
const readFile = jest.fn();
const realPath = jest.fn(async (path) => path);
jest.unstable_mockModule("node:fs/promises", () => ({
  readdir: readDirectory,
  readFile,
  realpath: realPath,
}));
const { default: collectDnsZoneRecords } =
  await import("../../../../../../../src/backend/metrics/collect/services/dns/zone/records.mjs");

test("collects zone files and summarizes the zones", async () => {
  const result = await collectDnsZoneRecords("/zones", {
    readDirectory: async () => [{ name: "db.example.test", isDirectory: () => false }],
    readFile: async () => "$ORIGIN example.test.\n@ IN A 192.0.2.10\n",
  });
  expect(result).toEqual({
    zoneCount: 1,
    recordCount: 1,
    zones: [
      {
        name: "example.test.",
        file: "db.example.test",
        recordCount: 1,
        records: [{ name: "example.test.", type: "A", ttl: null, class: "IN", data: "192.0.2.10" }],
      },
    ],
  });
});

test("uses the default file reader dependencies", async () => {
  readDirectory.mockResolvedValue([]);
  await expect(collectDnsZoneRecords("/zones")).resolves.toEqual({
    zoneCount: 0,
    recordCount: 0,
    zones: [],
  });
});
