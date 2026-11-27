export default function getHandshakeTime(handshakeSeconds, checkedAtMs) {
  if (handshakeSeconds === null || handshakeSeconds === 0) return null;
  return new Date(checkedAtMs - handshakeSeconds * 1000).toISOString();
}
