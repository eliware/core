import { isAbsolute, relative, sep } from "node:path";

export default function assertDnsZoneFileWithinDirectory(directory, filePath) {
  const path = relative(directory, filePath);
  if (path === ".." || path.startsWith(`..${sep}`) || isAbsolute(path))
    throw new Error("DNS zone file resolves outside its configured directory.");
}
