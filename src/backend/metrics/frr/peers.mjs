function instances(data) {
  return Object.values(data ?? {}).filter((item) => typeof item === "object" && item !== null);
}

export default function normalizeFrrPeers(summary) {
  const peers = new Map();
  const tables = summary?.peers ? [summary, ...instances(summary)] : instances(summary);
  for (const table of tables) {
    for (const [address, peer] of Object.entries(table.peers ?? {})) {
      peers.set(address, {
        address,
        description: peer.hostname ?? peer.description ?? null,
        remoteAs: peer.remoteAs ?? peer.remote_as ?? null,
        state: peer.state ?? peer.peerState ?? "unknown",
        prefixesReceived: peer.pfxRcd ?? peer.prefixReceived ?? null,
        prefixesSent: peer.pfxSnt ?? peer.prefixSent ?? null,
        uptime: peer.peerUptime ?? null,
      });
    }
  }
  return [...peers.values()];
}
