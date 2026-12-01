import { readFile as nodeReadFile } from "node:fs/promises";
import { join } from "node:path";

export default async function readSelectedDnsZoneFiles(
  directory,
  fileNames,
  { readFile = nodeReadFile } = {},
) {
  const files = [];
  for (const fileName of fileNames)
    files.push({ fileName, content: await readFile(join(directory, fileName), "utf8") });
  return files;
}
