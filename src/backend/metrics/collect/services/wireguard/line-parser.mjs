import parseWireGuardInterfaceLine from "./interface/line.mjs";
import parseWireGuardPeerLine from "./peer/line.mjs";

export default function parseWireGuardLine(line) {
  if (!line) return null;
  const [name, ...values] = line.split("\t");
  if (values.length === 4) return parseWireGuardInterfaceLine(name, values);
  if (values.length === 8) return parseWireGuardPeerLine(name, values);
  return null;
}
