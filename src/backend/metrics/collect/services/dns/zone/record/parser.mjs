import tokenizeDnsRecord from "../../../../../../../dns/tokenize.mjs";
import readDnsZoneRecordFields from "./fields.mjs";
import mapDnsZoneRecord from "./mapper.mjs";

export default function parseDnsZoneRecord(line, sourceLine, currentOwner, origin) {
  const tokens = tokenizeDnsRecord(line);
  const fields = readDnsZoneRecordFields(tokens, sourceLine, currentOwner, origin);
  if (fields.typeIndex === undefined || !fields.type) return { currentOwner };
  return mapDnsZoneRecord(tokens, fields);
}
