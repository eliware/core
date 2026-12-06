import isValidDnsName from "../name.mjs";

export default function validateNameserverTarget(_type, fields) {
  return fields.length === 1 && isValidDnsName(fields[0])
    ? null
    : "NS record has an invalid target name";
}
