export default function getHandshakeTime(handshakeSeconds) {
  if (handshakeSeconds === null || handshakeSeconds === 0) return null;
  const timestamp = new Date(handshakeSeconds * 1000);
  return Number.isFinite(timestamp.getTime()) ? timestamp.toISOString() : null;
}
