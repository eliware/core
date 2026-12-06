import maskCommentsAndStrings from "../mask.mjs";
import findInstanceBlockEnd from "./blocks.mjs";

export default function parseInstanceBlocks(text) {
  const source = maskCommentsAndStrings(text);
  const instances = new Map();
  const headers = [...source.matchAll(/vrrp_instance\s+(\S+)\s*\{/gu)];
  for (const header of headers) {
    if (instances.has(header[1])) return null;
    const start = header.index + header[0].length;
    const end = findInstanceBlockEnd(source, start);
    if (end === null) return null;
    instances.set(header[1], {
      body: text.slice(start, end - 1),
      validationBody: source.slice(start, end - 1),
    });
  }
  return instances.size > 0 ? instances : null;
}
