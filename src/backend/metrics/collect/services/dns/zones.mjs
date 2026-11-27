import { readdir as nodeReadDirectory } from "node:fs/promises";
import { readFile as nodeReadFile } from "node:fs/promises";
import { join } from "node:path";
import parseDnsZoneRecords from "./zone-parser.mjs";

export default async function collectDnsZones(
  metric,
  { readDirectory = nodeReadDirectory, readFile = nodeReadFile } = {},
) {
  if (!metric.path) throw new Error("DNS zone directory is not configured.");
  const entries = await readDirectory(metric.path);
  const zones = [];
  for (const entry of entries) {
    const fileName = typeof entry === "string" ? entry : entry.name;
    if (!fileName || fileName.startsWith(".")) continue;
    if (typeof entry === "object" && entry.isDirectory?.()) continue;
    const path = join(metric.path, fileName);
    const content = await readFile(path, "utf8");
    const parsed = parseDnsZoneRecords(content, fileName);
    zones.push({
      name: parsed.origin,
      file: fileName,
      recordCount: parsed.records.length,
      records: parsed.records,
    });
  }
  return {
    zoneCount: zones.length,
    recordCount: zones.reduce((total, zone) => total + zone.recordCount, 0),
    zones,
  };
}
