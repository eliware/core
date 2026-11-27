import { readdir as nodeReadDirectory, readFile as nodeReadFile } from "node:fs/promises";
import { join } from "node:path";

export default async function readDnsZoneFiles(
  directory,
  { readDirectory = nodeReadDirectory, readFile = nodeReadFile } = {},
) {
  const entries = await readDirectory(directory);
  const files = [];
  for (const entry of entries) {
    const fileName = typeof entry === "string" ? entry : entry.name;
    if (!fileName || fileName.startsWith(".")) continue;
    if (typeof entry === "object" && entry.isDirectory?.()) continue;
    files.push({ fileName, content: await readFile(join(directory, fileName), "utf8") });
  }
  return files;
}
