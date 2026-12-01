import parseDnsRecordMetadata from "../../../../../../../dns/zone/record/metadata.mjs";
import resolveDnsZoneRecordOwner from "./owner.mjs";
import createDnsZoneRecord from "./record.mjs";

export default function mapDnsZoneRecord(tokens, sourceLine, currentOwner, origin) {
  const fields = parseDnsRecordMetadata(tokens, sourceLine);
  if (!fields.type) return { currentOwner, typeIndex: fields.typeIndex };
  const owner = resolveDnsZoneRecordOwner(tokens, sourceLine, currentOwner, origin);
  return {
    currentOwner: owner.currentOwner,
    record: createDnsZoneRecord(fields, owner.name),
  };
}
