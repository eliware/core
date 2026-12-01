import scanDnsZoneStatements from "../../../../../../../dns/zone/scan/statements.mjs";

export default function scanDnsZoneStatementLines(contents) {
  const scanned = scanDnsZoneStatements(contents);
  return {
    lines: scanned.statements.map(({ line, sourceLine }) => ({ line, sourceLine })),
    errors: scanned.errors,
  };
}
