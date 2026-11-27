import parseDnsZoneRecords from "./parser.mjs";
import summarizeDnsZones from "./summary.mjs";
import readDnsZoneFiles from "../zone-files.mjs";

export default async function collectDnsZoneRecords(directory, dependencies = {}) {
  const files = await readDnsZoneFiles(directory, dependencies);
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
