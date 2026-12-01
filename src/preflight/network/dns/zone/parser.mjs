import tokenizeDnsRecord from "../../../../dns/tokenize.mjs";
import removeDnsZoneComment from "../../../../dns/zone/comment.mjs";
import getParenthesisDelta from "../../../../dns/zone/parenthesis-delta.mjs";
import validateDnsDirective from "../directives.mjs";
import validateDnsRecord from "../records.mjs";

export default function parseDnsZoneRecords(file, text) {
  const errors = [];
  const records = text.replace(/\r/gu, "").split("\n");
  let parentheses = 0;
  let soa = 0;
  let nameservers = 0;
  let pending = "";
  let pendingOwnerOmitted = false;
  let previousOwner;
  for (const [index, source] of records.entries()) {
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
    const parsedTokens = tokenizeDnsRecord(pending);
    pending = "";
    const tokens =
      pendingOwnerOmitted && previousOwner ? [previousOwner, ...parsedTokens] : parsedTokens;
    pendingOwnerOmitted = false;
    const result = tokens[0]?.startsWith("$")
      ? { errors: validateDnsDirective(file, tokens, index + 1), type: null }
      : validateDnsRecord(file, tokens, index + 1);
    errors.push(...result.errors);
    if (result.type) previousOwner = tokens[0];
    if (result.type === "SOA") soa += 1;
    if (result.type === "NS") nameservers += 1;
  }
  if (parentheses !== 0 || pending)
    errors.push(`FAIL ${file}: record parentheses are not balanced.`);
  return { errors, soa, nameservers };
}
