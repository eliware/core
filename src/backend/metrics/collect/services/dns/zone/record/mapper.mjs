import readDnsZoneRecordFields from "./fields.mjs";
import resolveDnsZoneRecordOwner from "./owner.mjs";

export default function mapDnsZoneRecord(tokens, sourceLine, currentOwner, origin) {
  const fields = readDnsZoneRecordFields(tokens, sourceLine);
  if (!fields.type) return { currentOwner, typeIndex: fields.typeIndex };
  const owner = resolveDnsZoneRecordOwner(tokens, sourceLine, currentOwner, origin);
  return {
    currentOwner: owner.currentOwner,
    record: {
      name: owner.name,
      type: fields.type,
      ttl: fields.ttl,
      class: fields.class,
      data: fields.data,
    },
  };
}
