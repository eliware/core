import { readFile as nodeReadFile, realpath as nodeRealPath } from "node:fs/promises";
import { join, resolve } from "node:path";
import assertDnsZoneFileWithinDirectory from "./path-policy.mjs";

export default async function readSelectedDnsZoneFiles(
  directory,
  fileNames,
  { readFile = nodeReadFile, realPath = nodeRealPath } = {},
) {
  const resolvedDirectory = await realPath(directory);
  const files = [];
  for (const fileName of fileNames) {
    const resolvedFile = await realPath(join(directory, fileName));
    if (resolve(resolvedFile) === resolve(resolvedDirectory)) continue;
    assertDnsZoneFileWithinDirectory(resolvedDirectory, resolvedFile);
    files.push({ fileName, content: await readFile(resolvedFile, "utf8") });
  }
  return files;
}
