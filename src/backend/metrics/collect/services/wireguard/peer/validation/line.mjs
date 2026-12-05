import isValidWireGuardPeerRow from "./row.mjs";

export default function isValidWireGuardPeerLine(interfaceName, values) {
  return isValidWireGuardPeerRow(interfaceName, values);
}
