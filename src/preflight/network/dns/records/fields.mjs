import validateAddressRecord from "./address.mjs";
import validateTargetRecord from "./targets.mjs";
import validateTextRecord from "./text.mjs";

export default function validateDnsRecordFields(type, fields) {
  return (
    validateTargetRecord(type, fields) ??
    validateAddressRecord(type, fields) ??
    validateTextRecord(type, fields)
  );
}
