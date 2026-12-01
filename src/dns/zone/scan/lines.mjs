import removeDnsZoneComment from "../comment.mjs";
import getParenthesisDelta from "../parenthesis-delta.mjs";

export default function scanDnsZoneLines(contents) {
  return contents
    .replace(/^\uFEFF/u, "")
    .replace(/\r/gu, "")
    .split("\n")
    .map((sourceLine, index) => {
      const cleanLine = removeDnsZoneComment(sourceLine);
      return {
        sourceLine,
        line: cleanLine.trim(),
        lineNumber: index + 1,
        parenthesisDelta: getParenthesisDelta(cleanLine),
      };
    });
}
