import summarizeDnsZones from "./summary.mjs";
import readDnsZoneFiles from "../zone-files.mjs";
import mapDnsZoneFiles from "./zones.mjs";

export default async function collectDnsZoneRecords(directory, dependencies = {}) {
  const files = await readDnsZoneFiles(directory, dependencies);
  const zones = mapDnsZoneFiles(files);
  return summarizeDnsZones(zones);
}
