import scanDnsZoneStatementLines from "./line-scanner.mjs";

export default function readDnsZoneStatementLines(contents) {
  return scanDnsZoneStatementLines(contents)
    .filter(({ line }) => line)
    .map(({ line, sourceLine, parenthesisDelta }) => ({ line, sourceLine, parenthesisDelta }));
}
