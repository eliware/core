import tokenizeDnsRecord from "../../../../../../../preflight/network/dns/tokenize.mjs";
import readDnsZoneRecordFields from "./fields.mjs";

export default function parseDnsZoneRecord(line, sourceLine, currentOwner, origin) {
  const tokens = tokenizeDnsRecord(line);
  const fields = readDnsZoneRecordFields(tokens, sourceLine, currentOwner, origin);
  if (fields.typeIndex === undefined || !fields.type) return { currentOwner };
  const metadata = tokens.slice(fields.omittedOwner ? 0 : 1, fields.typeIndex);
  return {
    currentOwner: fields.currentOwner,
    record: {
      name: fields.name,
      type: fields.type,
      ttl: metadata.find((token) => /^\d+$/u.test(token)) ?? null,
      class:
        metadata.find((token) => ["IN", "CH", "HS"].includes(token.toUpperCase()))?.toUpperCase() ??
        "IN",
      data: tokens.slice(fields.typeIndex + 1).join(" "),
    },
  };
}
