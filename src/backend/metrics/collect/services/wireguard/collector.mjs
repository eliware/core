import parseWireGuardInterface from "./interface.mjs";
import parseWireGuardPeer from "./peer.mjs";
import parseWireGuardLine from "./line-parser.mjs";

export default function collectWireGuardEntries(output, checkedAtMs) {
  const interfaces = [];
  const peers = [];
  for (const line of output.split(/\r?\n/u)) {
    const parsed = parseWireGuardLine(line);
    if (parsed?.type === "interface")
      interfaces.push(parseWireGuardInterface(parsed.name, parsed.values));
    if (parsed?.type === "peer")
      peers.push(parseWireGuardPeer(parsed.interfaceName, parsed.values, checkedAtMs));
  }
  return { interfaces, peers };
}
