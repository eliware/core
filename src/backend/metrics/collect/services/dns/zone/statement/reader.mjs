import removeDnsZoneComment from "../../../../../../../dns/zone/comment.mjs";
import getParenthesisDelta from "../../../../../../../dns/zone/parenthesis-delta.mjs";
import assembleDnsZoneStatements from "./assembler.mjs";

export default function readDnsZoneStatements(contents) {
  let depth = 0;
  const lines = [];
  for (const sourceLine of contents.replace(/^\uFEFF/u, "").split(/\r?\n/u)) {
    const cleanLine = removeDnsZoneComment(sourceLine);
    if (!cleanLine.trim()) continue;
    depth += getParenthesisDelta(cleanLine);
    lines.push({ line: cleanLine.trim(), sourceLine, depth });
  }
  return assembleDnsZoneStatements(lines, depth);
}
