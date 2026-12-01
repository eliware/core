import scanDnsZoneStatementLines from "./scanner.mjs";

export default function collectDnsZoneStatements(contents) {
  const scanned = scanDnsZoneStatementLines(contents);
  return scanned.lines;
}
