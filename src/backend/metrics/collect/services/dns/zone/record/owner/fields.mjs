import resolveDnsZoneRecordOwner from "../owner.mjs";

export default function resolveDnsZoneRecordOwnerFields(tokens, sourceLine, currentOwner, origin) {
  return resolveDnsZoneRecordOwner(tokens, sourceLine, currentOwner, origin);
}
