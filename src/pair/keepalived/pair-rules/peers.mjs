export default function validatePeers(name, first, second) {
  return first.source === second.peer && second.source === first.peer
    ? []
    : [`Keepalived ${name} peer addresses must be reciprocal.`];
}
