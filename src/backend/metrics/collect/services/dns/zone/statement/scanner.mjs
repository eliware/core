import removeDnsZoneComment from "../../../../../../../dns/zone/comment.mjs";
import getParenthesisDelta from "../../../../../../../dns/zone/parenthesis-delta.mjs";

export default function scanDnsZoneStatementLines(contents) {
  let depth = 0;
  const lines = [];
  for (const sourceLine of contents.replace(/^\uFEFF/u, "").split(/\r?\n/u)) {
    const cleanLine = removeDnsZoneComment(sourceLine);
    if (!cleanLine.trim()) continue;
    depth += getParenthesisDelta(cleanLine);
    lines.push({ line: cleanLine.trim(), sourceLine, depth });
  }
  return { lines, depth };
}
