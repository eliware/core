import scanDnsZoneStatements from "../../../../../../../dns/zone/scan/statements.mjs";

export default function scanValidatedDnsZoneStatements(contents) {
  const scanned = scanDnsZoneStatements(contents);
  if (scanned.errors.length) throw new Error("Unbalanced parentheses in DNS zone file.");
  return scanned.statements.map(({ line, sourceLine }) => ({ line, sourceLine }));
}
