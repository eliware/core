import { readdir as nodeReadDirectory, readFile as nodeReadFile } from "node:fs/promises";
import { join } from "node:path";

export default async function readSelectedDnsZoneFiles(
  directory,
  selectEntries,
  { readDirectory = nodeReadDirectory, readFile = nodeReadFile } = {},
) {
  const entries = (await readDirectory(directory)).filter(
    (entry) => typeof entry === "string" || !entry.isDirectory?.(),
  );
  const files = [];
  for (const fileName of selectEntries(entries))
    files.push({ fileName, content: await readFile(join(directory, fileName), "utf8") });
  return files;
}
