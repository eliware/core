import parseWireGuardLine from "./line-parser.mjs";

export default function collectWireGuardEntries(lines) {
  return lines.map((line) => parseWireGuardLine(line)).filter(Boolean);
}
