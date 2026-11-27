import removeDnsZoneComment from "../comment.mjs";

export default function readDnsZoneStatements(contents) {
  let statement = "";
  let depth = 0;
  const statements = [];
  for (const sourceLine of contents.replace(/^\uFEFF/u, "").split(/\r?\n/u)) {
    const cleanLine = removeDnsZoneComment(sourceLine);
    if (!cleanLine.trim()) continue;
    statement += `${statement ? " " : ""}${cleanLine.trim()}`;
    depth += [...cleanLine].filter((character) => character === "(").length;
    depth -= [...cleanLine].filter((character) => character === ")").length;
    if (depth > 0) continue;
    statements.push({ line: statement, sourceLine });
    statement = "";
  }
  if (depth !== 0) throw new Error("Unbalanced parentheses in DNS zone file.");
  return statements;
}
