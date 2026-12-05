import isValidWireGuardPeerLine from "./validation/line.mjs";

export default function parseWireGuardPeerLine(interfaceName, values) {
  if (!isValidWireGuardPeerLine(interfaceName, values)) return null;
  return { type: "peer", interfaceName, values };
}
