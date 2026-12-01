import mapDnsZoneFile from "./file-records.mjs";

export default function mapDnsZoneFiles(files) {
  return files.map(mapDnsZoneFile);
}
