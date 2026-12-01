import assertDnsZoneBalanced from "./balance.mjs";

export default function assembleDnsZoneStatements(lines, depth) {
  let statement = "";
  let firstSourceLine = "";
  const statements = [];
  for (const { line, sourceLine, depth: lineDepth } of lines) {
    if (!statement) firstSourceLine = sourceLine;
    statement += `${statement ? " " : ""}${line}`;
    if (lineDepth > 0) continue;
    statements.push({ line: statement, sourceLine: firstSourceLine });
    statement = "";
    firstSourceLine = "";
  }
  assertDnsZoneBalanced(depth);
  return statements;
}
