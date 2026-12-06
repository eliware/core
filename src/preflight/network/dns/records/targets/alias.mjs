import isValidDnsName from "../name.mjs";

export default function validateAliasTarget(type, fields) {
  return fields.length === 1 && isValidDnsName(fields[0])
    ? null
    : `${type} record has an invalid target name`;
}
