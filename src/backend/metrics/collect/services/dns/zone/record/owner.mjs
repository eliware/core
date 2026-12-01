import normalizeDnsZoneOwner from "./owner-name.mjs";

export default function resolveDnsZoneRecordOwner(tokens, sourceLine, currentOwner, origin) {
  const omittedOwner = /^\s/u.test(sourceLine);
  const owner = omittedOwner ? currentOwner : tokens[0];
  return {
    omittedOwner,
    currentOwner: omittedOwner ? currentOwner : owner,
    name: normalizeDnsZoneOwner(owner, origin),
  };
}
