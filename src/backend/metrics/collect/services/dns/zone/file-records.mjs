import parseDnsZoneRecords from "./parser.mjs";

export default function mapDnsZoneFile({ fileName, content }) {
  const parsed = parseDnsZoneRecords(content, fileName);
  return {
    name: parsed.origin,
    file: fileName,
    recordCount: parsed.records.length,
    records: parsed.records,
  };
}
