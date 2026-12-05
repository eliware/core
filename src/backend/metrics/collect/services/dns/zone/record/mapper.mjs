import parseDnsZoneRecordMetadataFields from "./metadata-fields.mjs";
import resolveDnsZoneRecordOwnerFields from "./owner/fields.mjs";
import createDnsZoneRecord from "./record.mjs";

export default function mapDnsZoneRecord(tokens, sourceLine, currentOwner, origin) {
  const fields = parseDnsZoneRecordMetadataFields(tokens, sourceLine);
  if (!fields.type) return { currentOwner, typeIndex: fields.typeIndex };
  const owner = resolveDnsZoneRecordOwnerFields(tokens, sourceLine, currentOwner, origin);
  return {
    currentOwner: owner.currentOwner,
    record: createDnsZoneRecord(fields, owner.name),
  };
}
