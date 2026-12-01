import parseWireGuardPeer from "./peer.mjs";

export default function collectWireGuardPeers(entries, checkedAtMs) {
  return entries
    .filter((entry) => entry.type === "peer")
    .map(({ interfaceName, values }) => parseWireGuardPeer(interfaceName, values, checkedAtMs));
}
