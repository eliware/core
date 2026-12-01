const interfacePattern = /^[A-Za-z0-9_.-]{1,15}$/u;

export default function isValidWireGuardInterfaceName(interfaceName) {
  return interfacePattern.test(interfaceName);
}
