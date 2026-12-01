import { readdir as nodeReadDirectory, readFile as nodeReadFile } from "node:fs/promises";
import { join } from "node:path";
import filterDnsZoneFiles from "./files.mjs";

export default async function readSelectedDnsZoneFiles(
  directory,
  selectEntries,
  { readDirectory = nodeReadDirectory, readFile = nodeReadFile } = {},
) {
  const entries = filterDnsZoneFiles(await readDirectory(directory));
  const files = [];
  for (const fileName of selectEntries(entries))
    files.push({ fileName, content: await readFile(join(directory, fileName), "utf8") });
  return files;
}
