import getDefaultZoneOrigin from "./origin.mjs";
import readStatements from "./statement/reader.mjs";
import processDnsZoneStatements from "./statement/processor.mjs";

export default function readDnsZoneStatements(contents, fileName) {
  return processDnsZoneStatements(readStatements(contents), getDefaultZoneOrigin(fileName));
}
