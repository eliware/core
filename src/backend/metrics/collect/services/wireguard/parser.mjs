import parseWireGuardInterface from "./interface.mjs";
import parseWireGuardPeer from "./peer.mjs";

export default function parseWireGuardDump(output, now = () => new Date()) {
  const interfaces = [];
  const peers = [];
  const checkedAtMs = now().getTime();
  for (const line of output.split(/\r?\n/u)) {
    if (!line) continue;
    const [name, ...values] = line.split("\t");
    if (values.length === 4) {
      interfaces.push(parseWireGuardInterface(name, values));
      continue;
    }
    if (values.length !== 8) continue;
    peers.push(parseWireGuardPeer(name, values, checkedAtMs));
  }
  return {
    totals: { interfaces: interfaces.length, peers: peers.length },
    interfaces,
    peers,
  };
}
