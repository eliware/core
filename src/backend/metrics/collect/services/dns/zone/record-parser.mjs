import tokenizeDnsRecord from "../../../../../../preflight/network/dns/tokenize.mjs";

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

function normalizeOwner(owner, origin) {
  if (owner === "@") return origin;
  if (owner.endsWith(".")) return owner;
  return `${owner}.${origin}`;
}

export default function parseDnsZoneRecord(line, sourceLine, currentOwner, origin) {
  const omittedOwner = /^\s/u.test(sourceLine);
  const tokens = tokenizeDnsRecord(line);
  const typeStart = omittedOwner ? 0 : 1;
  const typeIndex = tokens.findIndex(
    (token, index) => index >= typeStart && recordTypes.has(token.toUpperCase()),
  );
  if (typeIndex < 0 || !tokens[typeIndex + 1]) return { currentOwner };
  const owner = omittedOwner ? currentOwner : tokens[0];
  const metadata = tokens.slice(omittedOwner ? 0 : 1, typeIndex);
  return {
    currentOwner: omittedOwner ? currentOwner : owner,
    record: {
      name: normalizeOwner(owner, origin),
      type: tokens[typeIndex].toUpperCase(),
      ttl: metadata.find((token) => /^\d+$/u.test(token)) ?? null,
      class:
        metadata.find((token) => ["IN", "CH", "HS"].includes(token.toUpperCase()))?.toUpperCase() ??
        "IN",
      data: tokens.slice(typeIndex + 1).join(" "),
    },
  };
}
