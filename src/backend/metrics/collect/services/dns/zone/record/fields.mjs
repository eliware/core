import isDnsRecordType from "./types.mjs";
import resolveDnsZoneRecordOwner from "./owner.mjs";

export default function readDnsZoneRecordFields(tokens, sourceLine, currentOwner, origin) {
  const omittedOwner = /^\s/u.test(sourceLine);
  const typeStart = omittedOwner ? 0 : 1;
  const typeIndex = tokens.findIndex(
    (token, index) => index >= typeStart && isDnsRecordType(token),
  );
  if (typeIndex < 0 || !tokens[typeIndex + 1]) return { currentOwner, typeIndex };
  return {
    ...resolveDnsZoneRecordOwner(tokens, sourceLine, currentOwner, origin),
    type: tokens[typeIndex].toUpperCase(),
    typeIndex,
  };
}
