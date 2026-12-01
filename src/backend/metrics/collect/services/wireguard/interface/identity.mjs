import isValidWireGuardInterfaceName from "./name.mjs";

const keyPattern = /^[A-Za-z0-9+/]{43}=$/u;

export default function isValidWireGuardInterfaceIdentity(interfaceName, privateKey, publicKey) {
  return (
    isValidWireGuardInterfaceName(interfaceName) &&
    keyPattern.test(privateKey) &&
    keyPattern.test(publicKey)
  );
}
