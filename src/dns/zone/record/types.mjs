const recordTypes = new Set([
  "A",
  "AAAA",
  "CAA",
  "CNAME",
  "DS",
  "DNSKEY",
  "HTTPS",
  "MX",
  "NAPTR",
  "NS",
  "PTR",
  "RRSIG",
  "SOA",
  "SRV",
  "SSHFP",
  "SVCB",
  "TLSA",
  "TXT",
]);

export default function isDnsRecordType(value) {
  return typeof value === "string" && recordTypes.has(value.toUpperCase());
}
