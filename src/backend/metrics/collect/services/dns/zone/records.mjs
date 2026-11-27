import summarizeDnsZones from "./summary.mjs";
import readDnsZoneFiles from "../zone-files.mjs";
import mapDnsZoneFile from "./file-records.mjs";

export default async function collectDnsZoneRecords(directory, dependencies = {}) {
  const files = await readDnsZoneFiles(directory, dependencies);
  const zones = files.map(mapDnsZoneFile);
  return summarizeDnsZones(zones);
}
