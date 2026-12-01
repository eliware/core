import isValidWireGuardInterfaceName from "../interface/name.mjs";

const keyPattern = /^[A-Za-z0-9+/]{43}=$/u;

export default function isValidWireGuardPeerIdentity(interfaceName, values) {
  return (
    isValidWireGuardInterfaceName(interfaceName) &&
    keyPattern.test(values[0]) &&
    (keyPattern.test(values[1]) || values[1] === "(none)")
  );
}
