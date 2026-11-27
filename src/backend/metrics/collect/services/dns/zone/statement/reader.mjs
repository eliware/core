import removeDnsZoneComment from "../../../../../../../dns/zone/comment.mjs";
import getParenthesisDelta from "../../../../../../../dns/zone/parenthesis-delta.mjs";

export default function readDnsZoneStatements(contents) {
  let statement = "";
  let firstSourceLine = "";
  let depth = 0;
  const statements = [];
  for (const sourceLine of contents.replace(/^\uFEFF/u, "").split(/\r?\n/u)) {
    const cleanLine = removeDnsZoneComment(sourceLine);
    if (!cleanLine.trim()) continue;
    if (!statement) firstSourceLine = sourceLine;
    statement += `${statement ? " " : ""}${cleanLine.trim()}`;
    depth += getParenthesisDelta(cleanLine);
    if (depth > 0) continue;
    statements.push({ line: statement, sourceLine: firstSourceLine });
    statement = "";
    firstSourceLine = "";
  }
  if (depth !== 0) throw new Error("Unbalanced parentheses in DNS zone file.");
  return statements;
}
