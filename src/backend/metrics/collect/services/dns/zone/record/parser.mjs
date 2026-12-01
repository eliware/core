import tokenizeDnsRecord from "../../../../../../../dns/tokenize.mjs";
import mapDnsZoneRecord from "./mapper.mjs";

export default function parseDnsZoneRecord(line, sourceLine, currentOwner, origin) {
  const tokens = tokenizeDnsRecord(line);
  const mapped = mapDnsZoneRecord(tokens, sourceLine, currentOwner, origin);
  return mapped.record ? mapped : { currentOwner: mapped.currentOwner };
}
