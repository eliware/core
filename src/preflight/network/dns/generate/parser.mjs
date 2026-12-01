import isValidDnsName from "../records/name.mjs";
import expandGenerateField from "./field-expansion.mjs";
import isDnsRecordType from "../../../../dns/zone/record/types.mjs";

const supportedRecordTypes = new Set([
  "SOA",
  "NS",
  "A",
  "AAAA",
  "PTR",
  "CNAME",
  "MX",
  "TXT",
  "SRV",
  "CAA",
]);

export default function parseGenerateSyntax(tokens) {
  const range = tokens[1]?.match(/^(\d+)-(\d+)(?:\/(\d+))?$/u);
  if (!range || Number(range[2]) < Number(range[1]) || Number(range[3] ?? 1) < 1) return null;
  const name = expandGenerateField(tokens[2] ?? "");
  if (!name || name.includes("$") || !isValidDnsName(name)) return null;
  const typeIndex = tokens.findIndex(
    (token, index) =>
      index > 2 && isDnsRecordType(token) && supportedRecordTypes.has(token.toUpperCase()),
  );
  if (typeIndex < 3 || typeIndex - 3 > 2 || tokens.length <= typeIndex + 1) return null;
  let hasTtl = false;
  let hasClass = false;
  for (const value of tokens.slice(3, typeIndex)) {
    if (isDnsTtl(value) && !hasTtl) hasTtl = true;
    else if (["IN", "CH", "HS"].includes(value.toUpperCase()) && !hasClass) hasClass = true;
    else return null;
  }
  return {
    start: Number(range[1]),
    end: Number(range[2]),
    step: Number(range[3] ?? 1),
    name,
    type: tokens[typeIndex].toUpperCase(),
    fields: tokens.slice(typeIndex + 1),
  };
}

function isDnsTtl(value) {
  return /^(?:\d+[wdhms]?)+$/iu.test(value);
}
