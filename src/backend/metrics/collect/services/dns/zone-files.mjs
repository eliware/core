import { readdir as nodeReadDirectory, readFile as nodeReadFile } from "node:fs/promises";
import { join } from "node:path";
import selectDnsZoneFileEntries from "./zone-files/entries.mjs";

export default async function readDnsZoneFiles(
  directory,
  { readDirectory = nodeReadDirectory, readFile = nodeReadFile } = {},
) {
  const entries = await readDirectory(directory);
  const files = [];
  for (const fileName of selectDnsZoneFileEntries(entries)) {
    files.push({ fileName, content: await readFile(join(directory, fileName), "utf8") });
  }
  return files;
}
