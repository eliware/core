import getDefaultZoneOrigin from "./default-origin.mjs";
import readStatements from "./statement/records.mjs";
import processDnsZoneStatements from "./statement/processor.mjs";

export default function readDnsZoneStatements(contents, fileName) {
  return processDnsZoneStatements(readStatements(contents), getDefaultZoneOrigin(fileName));
}
