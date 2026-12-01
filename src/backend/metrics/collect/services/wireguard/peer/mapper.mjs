import getHandshakeTime from "../handshake-time.mjs";
import parseWireGuardNumber from "../number.mjs";

export default function parseWireGuardPeer(name, values, checkedAtMs) {
  const handshakeSeconds = parseWireGuardNumber(values[4]);
  return {
    interface: name,
    publicKey: values[0],
    endpoint: values[2] === "(none)" ? null : values[2],
    allowedIPs: values[3] === "(none)" ? [] : values[3].split(","),
    lastHandshakeAt: getHandshakeTime(handshakeSeconds, checkedAtMs),
    receivedBytes: parseWireGuardNumber(values[5]),
    sentBytes: parseWireGuardNumber(values[6]),
    keepaliveSeconds: parseWireGuardNumber(values[7]),
  };
}
