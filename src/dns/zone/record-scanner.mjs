import tokenizeDnsRecord from "../tokenize.mjs";
import scanDnsZoneLines from "./scan-lines.mjs";

export default function scanDnsZoneRecords(contents) {
  const errors = [];
  const records = [];
  let parentheses = 0;
  let pending = "";
  let pendingOwnerOmitted = false;
  let firstLine = 0;
  for (const { sourceLine, line, lineNumber, parenthesisDelta } of scanDnsZoneLines(contents)) {
    if (!line) continue;
    if (!pending) {
      pendingOwnerOmitted = /^\s/u.test(sourceLine) && !line.startsWith("$");
      firstLine = lineNumber;
    }
    parentheses += parenthesisDelta;
    if (parentheses < 0) {
      errors.push({ line: lineNumber, message: "record parentheses are not balanced." });
      parentheses = 0;
      pending = "";
      continue;
    }
    pending += `${pending ? " " : ""}${line}`;
    if (parentheses > 0) continue;
    records.push({
      tokens: tokenizeDnsRecord(pending),
      line: firstLine,
      pendingOwnerOmitted,
    });
    pending = "";
    pendingOwnerOmitted = false;
  }
  if (parentheses !== 0 || pending)
    errors.push({ line: null, message: "record parentheses are not balanced." });
  return { errors, records };
}
