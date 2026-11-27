import getDefaultZoneOrigin from "./default-origin.mjs";
import readStatements from "./statement/reader.mjs";
import processDnsZoneStatements from "./statement/processor.mjs";

export default function readDnsZoneStatements(contents, fileName) {
  return processDnsZoneStatements(readStatements(contents), getDefaultZoneOrigin(fileName));
}
