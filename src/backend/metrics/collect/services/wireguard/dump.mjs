import parseWireGuardLine from "./line-parser.mjs";

export default function parseWireGuardDumpEntries(output) {
  return output
    .split(/\r?\n/u)
    .map((line) => parseWireGuardLine(line))
    .filter(Boolean);
}
