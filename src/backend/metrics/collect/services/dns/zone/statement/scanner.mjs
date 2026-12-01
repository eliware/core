import scanDnsZoneLines from "../../../../../../../dns/zone/scan-lines.mjs";

export default function scanDnsZoneStatementLines(contents) {
  let depth = 0;
  const lines = [];
  for (const { line, sourceLine, parenthesisDelta } of scanDnsZoneLines(contents)) {
    if (!line) continue;
    depth += parenthesisDelta;
    lines.push({ line, sourceLine, depth });
  }
  return { lines, depth };
}
