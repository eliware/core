import { readdir as nodeReadDirectory, readFile as nodeReadFile } from "node:fs/promises";
import filterDnsZoneFiles from "./zone-files/files.mjs";
import selectDnsZoneFileEntries from "./zone-files/entries.mjs";
import readSelectedDnsZoneFiles from "./zone-files/reader.mjs";

export default async function readDnsZoneFiles(
  directory,
  { readDirectory = nodeReadDirectory, readFile = nodeReadFile } = {},
) {
  const entries = filterDnsZoneFiles(await readDirectory(directory));
  const fileNames = selectDnsZoneFileEntries(entries);
  return readSelectedDnsZoneFiles(directory, fileNames, { readFile });
}
