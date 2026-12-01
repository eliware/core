import isValidDnsName from "./records/name.mjs";
import validateAddressRecord from "./records/address.mjs";
import validateTargetRecord from "./records/targets.mjs";
import validateTextRecord from "./records/text.mjs";
import parseDnsRecordMetadata from "../../../dns/zone/record/metadata.mjs";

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

export default function validateDnsRecord(file, tokens, line) {
  const errors = [];
  const metadata = parseDnsRecordMetadata(tokens);
  const typeIndex = metadata.typeIndex;
  const options = tokens.slice(1, typeIndex);
  if (
    options.length > 2 ||
    options.some(
      (value) =>
        !isDnsTtl(value) &&
        (typeof value !== "string" || !["IN", "CH", "HS"].includes(value.toUpperCase())),
    ) ||
    !supportedRecordTypes.has(tokens[typeIndex]?.toUpperCase())
  )
    return invalidRecord(file, line);
  const type = tokens[typeIndex]?.toUpperCase();
  if (typeIndex < 0 || !isValidDnsName(tokens[0])) return invalidRecord(file, line);
  const fields = tokens.slice(typeIndex + 1);
  const detail =
    validateTargetRecord(type, fields) ??
    validateAddressRecord(type, fields) ??
    validateTextRecord(type, fields);
  if (detail) errors.push(`FAIL ${file}:${line}: ${detail}.`);
  return { errors, type };
}

function invalidRecord(file, line) {
  return { errors: [`FAIL ${file}:${line}: invalid DNS record.`], type: null };
}

function isDnsTtl(value) {
  return /^(?:\d+[wdhms]?)+$/iu.test(value ?? "");
}
