import scanDnsZoneStatementLines from "./scanner.mjs";

export default function scanValidatedDnsZoneStatements(contents) {
  const scanned = scanDnsZoneStatementLines(contents);
  if (scanned.errors.length) throw new Error("Unbalanced parentheses in DNS zone file.");
  return scanned.lines;
}
