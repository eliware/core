import scanDnsZoneLines from "../../../../../../../dns/zone/scan-lines.mjs";

export default function scanDnsZoneStatementLines(contents) {
  return scanDnsZoneLines(contents);
}
