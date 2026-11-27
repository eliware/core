import getDefaultZoneOrigin from "./origin.mjs";
import parseDnsZoneRecord from "./record-parser.mjs";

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

export default function parseDnsZoneRecords(contents, fileName) {
  let origin = getDefaultZoneOrigin(fileName);
  let currentOwner = "@";
  let statement = "";
  let depth = 0;
  const records = [];
  for (const sourceLine of contents.replace(/^\uFEFF/u, "").split(/\r?\n/u)) {
    const cleanLine = removeComment(sourceLine);
    if (!cleanLine.trim()) continue;
    statement += `${statement ? " " : ""}${cleanLine.trim()}`;
    depth += [...cleanLine].filter((character) => character === "(").length;
    depth -= [...cleanLine].filter((character) => character === ")").length;
    if (depth > 0) continue;
    const line = statement;
    statement = "";
    const originDirective = line.match(/^\$ORIGIN\s+(\S+)/iu);
    if (originDirective) {
      origin = originDirective[1];
      continue;
    }
    if (line.startsWith("$")) continue;
    const parsed = parseDnsZoneRecord(line, sourceLine, currentOwner, origin);
    currentOwner = parsed.currentOwner;
    if (parsed.record) records.push(parsed.record);
  }
  return { origin, records };
}
