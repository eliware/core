import isValidWireGuardPeerRow from "../validation.mjs";

export default function isValidWireGuardPeerLine(interfaceName, values) {
  return isValidWireGuardPeerRow(interfaceName, values);
}
