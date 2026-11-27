import selectDnsZoneFileEntries from "./zone-files/entries.mjs";
import readSelectedDnsZoneFiles from "./zone-files/reader.mjs";

export default function readDnsZoneFiles(directory, adapters) {
  return readSelectedDnsZoneFiles(directory, selectDnsZoneFileEntries, adapters);
}
