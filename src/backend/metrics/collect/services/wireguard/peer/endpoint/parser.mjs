export default function parseWireGuardPeerEndpoint(value) {
  const match = /^(?:\[([^\]]+)\]|([^:\s]+)):(\d+)$/u.exec(value);
  if (!match) return null;
  return { host: match[1] ?? match[2], bracketed: Boolean(match[1]), port: match[3] };
}
