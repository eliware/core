import isValidWireGuardInterfaceName from "./name.mjs";

const keyPattern = /^[A-Za-z0-9+/]{43}=$/u;

function isValidWireGuardKey(value) {
  if (!keyPattern.test(value)) return false;
  const bytes = Buffer.from(value, "base64");
  return bytes.length === 32 && bytes.toString("base64") === value;
}

export default function isValidWireGuardInterfaceIdentity(interfaceName, privateKey, publicKey) {
  return (
    isValidWireGuardInterfaceName(interfaceName) &&
    isValidWireGuardKey(privateKey) &&
    isValidWireGuardKey(publicKey)
  );
}
