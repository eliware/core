export default function createDnsZoneRecord(fields, ownerName) {
  return {
    name: ownerName,
    type: fields.type,
    ttl: fields.ttl,
    class: fields.class,
    data: fields.data,
  };
}
