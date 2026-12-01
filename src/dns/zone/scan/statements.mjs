import scanDnsZoneLines from "./lines.mjs";

export default function scanDnsZoneStatements(contents) {
  const errors = [];
  const statements = [];
  let depth = 0;
  let statement = "";
  let sourceLine = "";
  let firstLine = null;
  for (const scanned of scanDnsZoneLines(contents)) {
    if (!scanned.line) continue;
    if (!statement) {
      sourceLine = scanned.sourceLine;
      firstLine = scanned.lineNumber;
    }
    depth += scanned.parenthesisDelta;
    if (depth < 0) {
      errors.push({ line: scanned.lineNumber, message: "record parentheses are not balanced." });
      depth = 0;
      statement = "";
      sourceLine = "";
      firstLine = null;
      continue;
    }
    statement += `${statement ? " " : ""}${scanned.line}`;
    if (depth > 0) continue;
    statements.push({ line: statement, sourceLine, lineNumber: firstLine });
    statement = "";
    sourceLine = "";
    firstLine = null;
  }
  if (depth || statement)
    errors.push({ line: null, message: "record parentheses are not balanced." });
  return { statements, errors };
}
