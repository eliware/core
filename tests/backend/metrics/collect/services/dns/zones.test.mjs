import { expect, jest, test } from "@jest/globals";
import { join } from "node:path";
import collectDnsZones from "../../../../../../src/backend/metrics/collect/services/dns/zones.mjs";

test("filters directory entries and aggregates records from zone files", async () => {
  const readDirectory = jest
    .fn()
    .mockResolvedValue([
      "",
      ".hidden",
      { name: "subdir", isDirectory: () => true },
      { name: "db.example.test", isDirectory: () => false },
    ]);
  const readFile = jest.fn().mockResolvedValue("$ORIGIN example.test.\n@ IN A 192.0.2.10\n");
  const result = await collectDnsZones(
    { type: "dns-zones", path: "/etc/named/zones" },
    { readDirectory, readFile },
  );
  expect(readDirectory).toHaveBeenCalledWith("/etc/named/zones");
  expect(readFile).toHaveBeenCalledWith(join("/etc/named/zones", "db.example.test"), "utf8");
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

test("rejects an unset zone directory and reports an empty directory", async () => {
  await expect(collectDnsZones({})).rejects.toThrow("DNS zone directory is not configured.");
  await expect(
    collectDnsZones({ path: "/zones" }, { readDirectory: async () => [] }),
  ).resolves.toEqual({ zoneCount: 0, recordCount: 0, zones: [] });
});
