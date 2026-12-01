import { readFile as nodeReadFile, realpath as nodeRealPath } from "node:fs/promises";
import { isAbsolute, join, relative, sep } from "node:path";

function assertInsideDirectory(directory, filePath) {
  const path = relative(directory, filePath);
  if (path === ".." || path.startsWith(`..${sep}`) || isAbsolute(path))
    throw new Error("DNS zone file resolves outside its configured directory.");
}

export default async function readSelectedDnsZoneFiles(
  directory,
  fileNames,
  { readFile = nodeReadFile, realPath = nodeRealPath } = {},
) {
  const resolvedDirectory = await realPath(directory);
  const files = [];
  for (const fileName of fileNames) {
    const resolvedFile = await realPath(join(directory, fileName));
    assertInsideDirectory(resolvedDirectory, resolvedFile);
    files.push({ fileName, content: await readFile(resolvedFile, "utf8") });
  }
  return files;
}
