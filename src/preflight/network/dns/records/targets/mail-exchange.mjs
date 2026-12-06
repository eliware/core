import isValidDnsName from "../name.mjs";

export default function validateMailExchangeTarget(_type, fields) {
  const preference = fields[0] ?? "";
  const validPreference = /^\d+$/u.test(preference) && Number(preference) <= 65535;
  return fields.length === 2 && validPreference && isValidDnsName(fields[1])
    ? null
    : "MX record needs a valid preference and target name";
}
