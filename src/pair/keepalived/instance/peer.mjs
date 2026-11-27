export default function readInstancePeer(body) {
  const matches = [...body.matchAll(/unicast_peer\s*\{([^}]*)\}/gu)];
  if (matches.length !== 1) return undefined;
  const peers = matches[0][1].trim().split(/\s+/u).filter(Boolean);
  return peers.length === 1 ? peers[0] : undefined;
}
