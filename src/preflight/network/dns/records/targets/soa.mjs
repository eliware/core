import isValidDnsName from "../name.mjs";

export default function validateSoaTarget(_type, fields) {
  const timers = fields.slice(2);
  return fields.length === 7 &&
    isValidDnsName(fields[0]) &&
    isValidDnsName(fields[1]) &&
    timers.length === 5 &&
    timers.every((timer) => /^\d+$/u.test(timer))
    ? null
    : "SOA record needs valid names and five numeric timers";
}
