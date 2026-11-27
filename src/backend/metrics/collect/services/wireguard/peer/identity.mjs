const interfacePattern = /^[A-Za-z0-9_.-]{1,15}$/u;
const keyPattern = /^[A-Za-z0-9+/]{43}=$/u;

export default function isValidWireGuardPeerIdentity(interfaceName, values) {
  return (
    interfacePattern.test(interfaceName) &&
    keyPattern.test(values[0]) &&
    (values[1] === "(none)" || keyPattern.test(values[1]))
  );
}
