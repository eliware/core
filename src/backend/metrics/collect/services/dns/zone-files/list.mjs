import { readdir } from "node:fs/promises";
import filterDnsZoneFiles from "./files.mjs";
import selectDnsZoneFileEntries from "./entries.mjs";

export default async function listDnsZoneFiles(directory, { readDirectory = readdir } = {}) {
  const entries = filterDnsZoneFiles(await readDirectory(directory, { withFileTypes: true }));
  return selectDnsZoneFileEntries(entries);
}
