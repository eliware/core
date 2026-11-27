import isDnsRecordType from "./types.mjs";

function normalizeOwner(owner, origin) {
  if (owner === "@") return origin;
  if (owner.endsWith(".")) return owner;
  return `${owner}.${origin}`;
}

export default function readDnsZoneRecordFields(tokens, sourceLine, currentOwner, origin) {
  const omittedOwner = /^\s/u.test(sourceLine);
  const typeStart = omittedOwner ? 0 : 1;
  const typeIndex = tokens.findIndex(
    (token, index) => index >= typeStart && isDnsRecordType(token),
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
