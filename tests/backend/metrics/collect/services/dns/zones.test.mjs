import { expect, jest, test } from "@jest/globals";
import { join } from "node:path";
import collectDnsZones from "../../../../../../src/backend/metrics/collect/services/dns/zones.mjs";

test("reads zone records into structured zone and record data", async () => {
  const readDirectory = jest
    .fn()
    .mockResolvedValue([
      "",
      ".hidden",
      { name: "subdir", isDirectory: () => true },
      { name: "db.example.test", isDirectory: () => false },
    ]);
  const readFile = jest
    .fn()
    .mockResolvedValue(
      [
        "$ORIGIN example.test.",
        "$TTL 3600",
        "@ IN SOA ns.example.test. hostmaster.example.test. (",
        "  2026112601 3600 600 604800 300 )",
        "@ 300 IN NS ns.example.test.",
        "www 60 IN A 192.0.2.10 ; edge address",
        "ns.example.test. IN A 192.0.2.53",
        'txt IN TXT "semi;colon stays" ; comment ends here',
        "  IN AAAA 2001:db8::10",
        "unsupported value",
      ].join("\n"),
    );
  const result = await collectDnsZones(
    { type: "dns-zones", path: "/etc/named/zones" },
    { readDirectory, readFile },
  );
  expect(readFile).toHaveBeenCalledWith(join("/etc/named/zones", "db.example.test"), "utf8");
  expect(result.zoneCount).toBe(1);
  expect(result.recordCount).toBe(6);
  expect(result.zones[0]).toMatchObject({ name: "example.test.", file: "db.example.test" });
  expect(result.zones[0].records).toEqual([
    {
      name: "example.test.",
      type: "SOA",
      ttl: null,
      class: "IN",
      data: "ns.example.test. hostmaster.example.test. 2026112601 3600 600 604800 300",
    },
    { name: "example.test.", type: "NS", ttl: "300", class: "IN", data: "ns.example.test." },
    { name: "www.example.test.", type: "A", ttl: "60", class: "IN", data: "192.0.2.10" },
    { name: "ns.example.test.", type: "A", ttl: null, class: "IN", data: "192.0.2.53" },
    { name: "txt.example.test.", type: "TXT", ttl: null, class: "IN", data: '"semi;colon stays"' },
    { name: "txt.example.test.", type: "AAAA", ttl: null, class: "IN", data: "2001:db8::10" },
  ]);
});

test("uses a file-name origin and supports strings and escaped quotes", async () => {
  const result = await collectDnsZones(
    { path: "/zones" },
    {
      readDirectory: async () => ["example.zone"],
      readFile: async () => 'host TXT "a \\"quoted\\" value"; comment\n@ CH NS ns.example.\n',
    },
  );
  expect(result.zones[0].name).toBe("example.");
  expect(
    result.zones[0].records.map(({ type, class: recordClass }) => [type, recordClass]),
  ).toEqual([
    ["TXT", "IN"],
    ["NS", "CH"],
  ]);
});

test("rejects an unset zone directory and reports empty directories", async () => {
  await expect(collectDnsZones({})).rejects.toThrow("DNS zone directory is not configured.");
  await expect(
    collectDnsZones({ path: "/zones" }, { readDirectory: async () => [] }),
  ).resolves.toEqual({
    zoneCount: 0,
    recordCount: 0,
    zones: [],
  });
});
