import parseWireGuardInterface from "./interface.mjs";
import parseWireGuardPeer from "./peer.mjs";
import parseWireGuardLine from "./line-parser.mjs";

export default function parseWireGuardDump(output, now = () => new Date()) {
  const interfaces = [];
  const peers = [];
  const checkedAtMs = now().getTime();
  for (const line of output.split(/\r?\n/u)) {
    const parsed = parseWireGuardLine(line);
    if (parsed?.type === "interface")
      interfaces.push(parseWireGuardInterface(parsed.name, parsed.values));
    if (parsed?.type === "peer")
      peers.push(parseWireGuardPeer(parsed.name, parsed.values, checkedAtMs));
  }
  return {
    totals: { interfaces: interfaces.length, peers: peers.length },
    interfaces,
    peers,
  };
}
