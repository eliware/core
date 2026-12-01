import tokenizeDnsRecord from "../../../../dns/tokenize.mjs";
import scanDnsZoneLines from "../../../../dns/zone/scan-lines.mjs";

export default function scanDnsZoneRecords(file, text) {
  const errors = [];
  const records = [];
  let parentheses = 0;
  let pending = "";
  let pendingOwnerOmitted = false;
  for (const { sourceLine, line, lineNumber, parenthesisDelta } of scanDnsZoneLines(text)) {
    if (!line) continue;
    if (!pending) pendingOwnerOmitted = /^\s/u.test(sourceLine) && !line.startsWith("$");
    parentheses += parenthesisDelta;
    if (parentheses < 0) {
      errors.push(`FAIL ${file}:${lineNumber}: record parentheses are not balanced.`);
      parentheses = 0;
      pending = "";
      continue;
    }
    pending += `${pending ? " " : ""}${line}`;
    if (parentheses > 0) continue;
    records.push({ tokens: tokenizeDnsRecord(pending), line: lineNumber, pendingOwnerOmitted });
    pending = "";
    pendingOwnerOmitted = false;
  }
  if (parentheses !== 0 || pending)
    errors.push(`FAIL ${file}: record parentheses are not balanced.`);
  return { errors, records };
}
