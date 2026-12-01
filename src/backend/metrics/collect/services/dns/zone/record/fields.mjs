import readDnsZoneRecordMetadata from "./metadata.mjs";

export default function readDnsZoneRecordFields(tokens, sourceLine) {
  const metadata = readDnsZoneRecordMetadata(tokens, sourceLine);
  if (!metadata.type) return metadata;
  return {
    ...metadata,
    data: tokens.slice(metadata.typeIndex + 1).join(" "),
  };
}
