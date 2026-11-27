import parseDnsZoneRecord from "./record/parser.mjs";
import readDnsZoneStatements from "./statements.mjs";

export default function parseDnsZoneRecords(contents, fileName) {
  const { origin, statements } = readDnsZoneStatements(contents, fileName);
  let currentOwner = "@";
  const records = [];
  for (const { line, sourceLine, origin: currentOrigin } of statements) {
    const parsed = parseDnsZoneRecord(line, sourceLine, currentOwner, currentOrigin);
    currentOwner = parsed.currentOwner;
    if (parsed.record) records.push(parsed.record);
  }
  return { origin, records };
}
