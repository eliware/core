import isValidWireGuardInterfaceName from "../../interface/name.mjs";
import areValidWireGuardPeerKeys from "../keys.mjs";

export default function isValidWireGuardPeerIdentity(interfaceName, values) {
  return isValidWireGuardInterfaceName(interfaceName) && areValidWireGuardPeerKeys(values);
}
