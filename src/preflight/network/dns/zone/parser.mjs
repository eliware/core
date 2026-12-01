import validateDnsDirective from "../directives.mjs";
import validateDnsRecord from "../records.mjs";
import scanDnsZoneRecords from "../../../../dns/zone/record/scanner.mjs";

export default function parseDnsZoneRecords(file, text) {
  const scanned = scanDnsZoneRecords(text);
  const errors = scanned.errors.map(({ line }) =>
    line
      ? `FAIL ${file}:${line}: record parentheses are not balanced.`
      : `FAIL ${file}: record parentheses are not balanced.`,
  );
  let soa = 0;
  let nameservers = 0;
  let previousOwner;
  for (const { tokens: parsedTokens, line, pendingOwnerOmitted } of scanned.records) {
    const tokens =
      pendingOwnerOmitted && previousOwner ? [previousOwner, ...parsedTokens] : parsedTokens;
    const result = tokens[0]?.startsWith("$")
      ? { errors: validateDnsDirective(file, tokens, line), type: null }
      : validateDnsRecord(file, tokens, line);
    errors.push(...result.errors);
    if (result.type) previousOwner = tokens[0];
    if (result.type === "SOA") soa += 1;
    if (result.type === "NS") nameservers += 1;
  }
  return { errors, soa, nameservers };
}
