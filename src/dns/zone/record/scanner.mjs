import tokenizeDnsRecord from "../../tokenize.mjs";
import scanDnsZoneStatements from "../scan/statements.mjs";

export default function scanDnsZoneRecords(contents) {
  const scanned = scanDnsZoneStatements(contents);
  return {
    errors: scanned.errors,
    records: scanned.statements.map(({ line, sourceLine, lineNumber }) => ({
      tokens: tokenizeDnsRecord(line),
      line: lineNumber,
      pendingOwnerOmitted: /^\s/u.test(sourceLine) && !line.startsWith("$"),
    })),
  };
}
