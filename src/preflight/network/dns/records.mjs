import isValidDnsName from "./records/name.mjs";
import parseDnsRecordOptions from "./records/metadata.mjs";
import validateDnsRecordFields from "./records/fields.mjs";

export default function validateDnsRecord(file, tokens, line) {
  const errors = [];
  const metadata = parseDnsRecordOptions(tokens);
  if (!metadata || metadata.typeIndex < 0 || !isValidDnsName(tokens[0]))
    return invalidRecord(file, line);
  const fields = tokens.slice(metadata.typeIndex + 1);
  const detail = validateDnsRecordFields(metadata.type, fields);
  if (detail) errors.push(`FAIL ${file}:${line}: ${detail}.`);
  return { errors, type: metadata.type };
}

function invalidRecord(file, line) {
  return { errors: [`FAIL ${file}:${line}: invalid DNS record.`], type: null };
}
