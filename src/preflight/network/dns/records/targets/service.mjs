import isValidDnsName from "../name.mjs";

export default function validateServiceTarget(_type, fields) {
  const numbers = fields.slice(0, 3);
  const validNumbers = numbers.every(
    (value) => /^\d+$/u.test(value ?? "") && Number(value) <= 65535,
  );
  return fields.length === 4 && validNumbers && isValidDnsName(fields[3])
    ? null
    : "SRV record needs three valid numbers and a target name";
}
