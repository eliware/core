import isValidWireGuardPeerRow from "./validation/row.mjs";

export default function parseWireGuardPeerLine(interfaceName, values) {
  if (!isValidWireGuardPeerRow(interfaceName, values)) return null;
  return { type: "peer", interfaceName, values };
}
