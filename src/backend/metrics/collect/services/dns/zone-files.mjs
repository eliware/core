import listDnsZoneFiles from "./zone-files/list.mjs";
import readSelectedDnsZoneFiles from "./zone-files/reader.mjs";

export default async function readDnsZoneFiles(directory, { readDirectory, readFile } = {}) {
  const fileNames = await listDnsZoneFiles(directory, { readDirectory });
  return readSelectedDnsZoneFiles(directory, fileNames, { readFile });
}
