import isValidWireGuardIdentity from "../identity.mjs";

export default function isValidWireGuardPeerIdentity(interfaceName, values) {
  return isValidWireGuardIdentity(interfaceName, values[0], values[1], true);
}
