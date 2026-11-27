import parseDnsZoneRecord from "./record/parser.mjs";

export default function parseDnsZoneStatements(statements) {
  let currentOwner = "@";
  const records = [];
  for (const { line, sourceLine, origin } of statements) {
    const parsed = parseDnsZoneRecord(line, sourceLine, currentOwner, origin);
    currentOwner = parsed.currentOwner;
    if (parsed.record) records.push(parsed.record);
  }
  return records;
}
