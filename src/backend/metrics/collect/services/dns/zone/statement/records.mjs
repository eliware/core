import assembleDnsZoneStatements from "./assembler.mjs";
import scanDnsZoneStatementLines from "./scanner.mjs";

export default function collectDnsZoneStatements(contents) {
  const scanned = scanDnsZoneStatementLines(contents);
  return assembleDnsZoneStatements(scanned.lines, scanned.depth);
}
