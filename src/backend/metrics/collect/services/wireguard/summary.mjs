export default function summarizeWireGuardCollections(interfaces, peers) {
  return {
    totals: { interfaces: interfaces.length, peers: peers.length },
    interfaces,
    peers,
  };
}
