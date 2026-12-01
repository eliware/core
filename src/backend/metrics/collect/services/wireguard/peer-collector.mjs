import parseWireGuardPeer from "./peer/mapper.mjs";

export default function collectWireGuardPeers(entries, checkedAtMs) {
  return entries
    .filter((entry) => entry.type === "peer")
    .map(({ interfaceName, values }) => parseWireGuardPeer(interfaceName, values, checkedAtMs));
}
