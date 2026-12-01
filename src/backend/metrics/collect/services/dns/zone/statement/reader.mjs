import assembleDnsZoneStatements from "./assembler.mjs";
import scanDnsZoneStatementLines from "./scanner.mjs";

export default function readDnsZoneStatements(contents) {
  const scanned = scanDnsZoneStatementLines(contents);
  return assembleDnsZoneStatements(scanned.lines, scanned.depth);
}
