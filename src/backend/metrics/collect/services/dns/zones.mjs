import parseDnsZoneRecords from "./zone/parser.mjs";
import summarizeDnsZones from "./zone/summary.mjs";
import readDnsZoneFiles from "./zone-files.mjs";

export default async function collectDnsZones(metric, dependencies = {}) {
  if (!metric.path) throw new Error("DNS zone directory is not configured.");
  const files = await readDnsZoneFiles(metric.path, dependencies);
  const zones = files.map(({ fileName, content }) => {
    const parsed = parseDnsZoneRecords(content, fileName);
    return {
      name: parsed.origin,
      file: fileName,
      recordCount: parsed.records.length,
      records: parsed.records,
    };
  });
  return summarizeDnsZones(zones);
}
