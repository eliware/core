import parseDnsRecordMetadata from "../../../../../../../dns/zone/record/metadata.mjs";

export default function parseDnsZoneRecordMetadataFields(tokens, sourceLine) {
  return parseDnsRecordMetadata(tokens, sourceLine);
}
