import { expect, jest, test } from "@jest/globals";

const readDirectory = jest.fn();
const readFile = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({
  readdir: readDirectory,
  readFile,
}));
const { default: collectDnsZoneRecords } =
  await import("../../../../../../../src/backend/metrics/collect/services/dns/zone/records.mjs");

test("maps zone files to zone records and totals", async () => {
  const result = await collectDnsZoneRecords("/zones", {
    readDirectory: async () => ["example.zone"],
    readFile: async () => "$ORIGIN example.test.\n@ IN A 192.0.2.1\n",
  });
  expect(result).toMatchObject({
    zoneCount: 1,
    recordCount: 1,
    zones: [{ name: "example.test.", file: "example.zone", recordCount: 1 }],
  });
});

test("summarizes an empty zone directory", async () => {
  await expect(collectDnsZoneRecords("/zones", { readDirectory: async () => [] })).resolves.toEqual(
    { zoneCount: 0, recordCount: 0, zones: [] },
  );
});

test("uses the default file reader dependencies", async () => {
  readDirectory.mockResolvedValue([]);
  await expect(collectDnsZoneRecords("/zones")).resolves.toEqual({
    zoneCount: 0,
    recordCount: 0,
    zones: [],
  });
});
