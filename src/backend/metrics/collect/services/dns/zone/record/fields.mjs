import isDnsRecordType from "./types.mjs";

export default function readDnsZoneRecordFields(tokens, sourceLine) {
  const omittedOwner = /^\s/u.test(sourceLine);
  const typeStart = omittedOwner ? 0 : 1;
  const typeIndex = tokens.findIndex(
    (token, index) => index >= typeStart && isDnsRecordType(token),
  );
  if (typeIndex < 0 || !tokens[typeIndex + 1]) return { typeIndex };
  const metadata = tokens.slice(omittedOwner ? 0 : 1, typeIndex);
  return {
    omittedOwner,
    typeIndex,
    type: tokens[typeIndex].toUpperCase(),
    ttl: metadata.find((token) => /^\d+$/u.test(token)) ?? null,
    class:
      metadata.find((token) => ["IN", "CH", "HS"].includes(token.toUpperCase()))?.toUpperCase() ??
      "IN",
    data: tokens.slice(typeIndex + 1).join(" "),
  };
}
