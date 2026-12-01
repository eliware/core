import scanValidatedDnsZoneStatements from "./validated-scanner.mjs";

export default function collectDnsZoneStatements(contents) {
  return scanValidatedDnsZoneStatements(contents);
}
