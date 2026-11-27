import getDefaultZoneOrigin from "./origin.mjs";
import processDnsOriginDirective from "./origin-directive.mjs";

function removeComment(line) {
  let quoted = false;
  let escaped = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (escaped) escaped = false;
    else if (character === "\\") escaped = true;
    else if (character === '"') quoted = !quoted;
    else if (character === ";" && !quoted) return line.slice(0, index);
  }
  return line;
}

export default function readDnsZoneStatements(contents, fileName) {
  let origin = getDefaultZoneOrigin(fileName);
  let statement = "";
  let depth = 0;
  const statements = [];
  for (const sourceLine of contents.replace(/^\uFEFF/u, "").split(/\r?\n/u)) {
    const cleanLine = removeComment(sourceLine);
    if (!cleanLine.trim()) continue;
    statement += `${statement ? " " : ""}${cleanLine.trim()}`;
    depth += [...cleanLine].filter((character) => character === "(").length;
    depth -= [...cleanLine].filter((character) => character === ")").length;
    if (depth > 0) continue;
    const line = statement;
    statement = "";
    const directive = processDnsOriginDirective(line, origin);
    origin = directive.origin;
    if (!directive.isDirective) statements.push({ line, sourceLine, origin });
  }
  return { origin, statements };
}
