function normalizeOwner(owner, origin) {
  if (owner === "@") return origin;
  if (owner.endsWith(".")) return owner;
  return `${owner}.${origin}`;
}

export default function resolveDnsZoneRecordOwner(tokens, sourceLine, currentOwner, origin) {
  const omittedOwner = /^\s/u.test(sourceLine);
  const owner = omittedOwner ? currentOwner : tokens[0];
  return {
    omittedOwner,
    currentOwner: omittedOwner ? currentOwner : owner,
    name: normalizeOwner(owner, origin),
  };
}
