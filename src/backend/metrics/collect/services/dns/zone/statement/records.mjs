import assembleDnsZoneStatements from "./assembler.mjs";
import readDnsZoneStatements from "./reader.mjs";

export default function collectDnsZoneStatements(contents) {
  const scanned = readDnsZoneStatements(contents);
  return assembleDnsZoneStatements(scanned.lines, scanned.depth);
}
