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

export default function readDnsZoneRecordFields(tokens, sourceLine, currentOwner, origin) {
  const omittedOwner = /^\s/u.test(sourceLine);
  const typeStart = omittedOwner ? 0 : 1;
  const typeIndex = tokens.findIndex(
    (token, index) => index >= typeStart && recordTypes.has(token.toUpperCase()),
  );
  if (typeIndex < 0 || !tokens[typeIndex + 1]) return { currentOwner, typeIndex };
  const owner = omittedOwner ? currentOwner : tokens[0];
  return {
    omittedOwner,
    type: tokens[typeIndex].toUpperCase(),
    typeIndex,
    currentOwner: omittedOwner ? currentOwner : owner,
    name: normalizeOwner(owner, origin),
  };
}
