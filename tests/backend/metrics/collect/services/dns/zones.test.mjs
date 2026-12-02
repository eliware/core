import { expect, jest, test } from "@jest/globals";
import collectDnsZones from "../../../../../../src/backend/metrics/collect/services/dns/zones.mjs";

test("requires a configured DNS zone directory", async () => {
  await expect(collectDnsZones({ type: "dns-zones" })).rejects.toThrow(
    "DNS zone directory is not configured.",
  );
});

test("passes the zone directory and file dependencies to the collector", async () => {
  const readDirectory = jest.fn().mockResolvedValue([]);
  const readFile = jest.fn();
  const realPath = jest.fn(async (path) => path);
  await expect(
    collectDnsZones({ type: "dns-zones", path: "/zones" }, { readDirectory, readFile, realPath }),
  ).resolves.toEqual({ zoneCount: 0, recordCount: 0, zones: [] });
  expect(readDirectory).toHaveBeenCalledWith("/zones", { withFileTypes: true });
  expect(readFile).not.toHaveBeenCalled();
});
