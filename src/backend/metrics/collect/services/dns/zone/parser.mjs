import parseDnsZoneStatements from "./records-parser.mjs";
import readDnsZoneStatements from "./statements.mjs";

export default function parseDnsZoneRecords(contents, fileName) {
  const { origin, statements } = readDnsZoneStatements(contents, fileName);
  return { origin, records: parseDnsZoneStatements(statements) };
}
