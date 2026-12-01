import scanStatementSourceLines from "./line-scanner.mjs";

export default function scanDnsZoneStatementLines(contents) {
  let depth = 0;
  const lines = [];
  for (const { line, sourceLine, parenthesisDelta } of scanStatementSourceLines(contents)) {
    depth += parenthesisDelta;
    lines.push({ line, sourceLine, depth });
  }
  return { lines, depth };
}
