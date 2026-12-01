import validateAddressRecord from "./records/address.mjs";
import validateTargetRecord from "./records/targets.mjs";
import validateTextRecord from "./records/text.mjs";
import parseGenerateSyntax from "./generate/parser.mjs";
import expandGenerateField from "./generate/field-expansion.mjs";

export default function isValidGenerate(tokens) {
  const parsed = parseGenerateSyntax(tokens);
  if (!parsed || parsed.type === "SOA") return false;
  return (
    !validateTargetRecord(parsed.type, parsed.fields.map(expandGenerateField)) &&
    !validateAddressRecord(parsed.type, parsed.fields.map(expandGenerateField)) &&
    !validateTextRecord(parsed.type, parsed.fields.map(expandGenerateField))
  );
}
