import tokenizeDnsRecord from "../../../../dns/tokenize.mjs";
import removeDnsZoneComment from "../../../../dns/zone/comment.mjs";
import getParenthesisDelta from "../../../../dns/zone/parenthesis-delta.mjs";

export default function scanDnsZoneRecords(file, text) {
  const errors = [];
  const records = [];
  let parentheses = 0;
  let pending = "";
  let pendingOwnerOmitted = false;
  for (const [index, source] of text.replace(/\r/gu, "").split("\n").entries()) {
    const line = removeDnsZoneComment(source).trim();
    if (!line) continue;
    if (!pending) pendingOwnerOmitted = /^\s/u.test(source) && !line.startsWith("$");
    parentheses += getParenthesisDelta(line);
    if (parentheses < 0) {
      errors.push(`FAIL ${file}:${index + 1}: record parentheses are not balanced.`);
      parentheses = 0;
      pending = "";
      continue;
    }
    pending += `${pending ? " " : ""}${line}`;
    if (parentheses > 0) continue;
    records.push({ tokens: tokenizeDnsRecord(pending), line: index + 1, pendingOwnerOmitted });
    pending = "";
    pendingOwnerOmitted = false;
  }
  if (parentheses !== 0 || pending)
    errors.push(`FAIL ${file}: record parentheses are not balanced.`);
  return { errors, records };
}
