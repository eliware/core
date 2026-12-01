import isDnsRecordType from "./types.mjs";
import resolveDnsZoneRecordOwner from "./owner.mjs";

export default function mapDnsZoneRecord(tokens, sourceLine, currentOwner, origin) {
  const omittedOwner = /^\s/u.test(sourceLine);
  const typeStart = omittedOwner ? 0 : 1;
  const typeIndex = tokens.findIndex(
    (token, index) => index >= typeStart && isDnsRecordType(token),
  );
  if (typeIndex < 0 || !tokens[typeIndex + 1]) return { currentOwner, typeIndex };
  const fields = {
    ...resolveDnsZoneRecordOwner(tokens, sourceLine, currentOwner, origin),
    type: tokens[typeIndex].toUpperCase(),
    typeIndex,
  };
  const metadata = tokens.slice(fields.omittedOwner ? 0 : 1, fields.typeIndex);
  return {
    currentOwner: fields.currentOwner,
    record: {
      name: fields.name,
      type: fields.type,
      ttl: metadata.find((token) => /^\d+$/u.test(token)) ?? null,
      class:
        metadata.find((token) => ["IN", "CH", "HS"].includes(token.toUpperCase()))?.toUpperCase() ??
        "IN",
      data: tokens.slice(fields.typeIndex + 1).join(" "),
    },
  };
}
