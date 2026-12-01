import scanDnsZoneStatements from "../../../../../../../dns/zone/scan/statements.mjs";

export default function scanDnsZoneStatementLines(contents) {
  const scanned = scanDnsZoneStatements(contents);
  if (scanned.errors.length) throw new Error("Unbalanced parentheses in DNS zone file.");
  return {
    lines: scanned.statements.map(({ line, sourceLine }) => ({ line, sourceLine })),
    depth: 0,
  };
}
