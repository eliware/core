import removeDnsZoneComment from "../comment.mjs";

function parenthesisDelta(line) {
  let quoted = false;
  let escaped = false;
  let delta = 0;
  for (const character of line) {
    if (escaped) escaped = false;
    else if (character === "\\") escaped = true;
    else if (character === '"') quoted = !quoted;
    else if (!quoted && character === "(") delta += 1;
    else if (!quoted && character === ")") delta -= 1;
  }
  return delta;
}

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
    depth += parenthesisDelta(cleanLine);
    if (depth > 0) continue;
    statements.push({ line: statement, sourceLine: firstSourceLine });
    statement = "";
    firstSourceLine = "";
  }
  if (depth !== 0) throw new Error("Unbalanced parentheses in DNS zone file.");
  return statements;
}
