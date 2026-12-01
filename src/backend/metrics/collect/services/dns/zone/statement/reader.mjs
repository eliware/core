import scanDnsZoneStatementLines from "./scanner.mjs";

export default function readDnsZoneStatements(contents) {
  return scanDnsZoneStatementLines(contents);
}
