import parseDnsZoneRecords from "./dns/zone/parser.mjs";
import validateDnsZoneRequirements from "./dns/zone/requirements.mjs";

export default function validateDns(file, text) {
  const { errors, soa, nameservers } = parseDnsZoneRecords(file, text);
  return [...errors, ...validateDnsZoneRequirements(file, soa, nameservers)];
}
