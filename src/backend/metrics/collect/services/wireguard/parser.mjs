import parseWireGuardLine from "./line-parser.mjs";
import collectWireGuardInterfaces from "./interface/collector.mjs";
import collectWireGuardPeers from "./peer-collector.mjs";

export default function parseWireGuardDump(output, now = () => new Date()) {
  const entries = output
    .split(/\r?\n/u)
    .map((line) => parseWireGuardLine(line))
    .filter(Boolean);
  const interfaces = collectWireGuardInterfaces(entries);
  const peers = collectWireGuardPeers(entries, now().getTime());
  return {
    totals: { interfaces: interfaces.length, peers: peers.length },
    interfaces,
    peers,
  };
}
