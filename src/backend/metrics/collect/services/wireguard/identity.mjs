const interfacePattern = /^[A-Za-z0-9_.-]{1,15}$/u;
const keyPattern = /^[A-Za-z0-9+/]{43}=$/u;

export default function isValidWireGuardIdentity(
  interfaceName,
  firstKey,
  secondKey,
  allowMissingSecondKey = false,
) {
  return (
    interfacePattern.test(interfaceName) &&
    keyPattern.test(firstKey) &&
    (keyPattern.test(secondKey) || (allowMissingSecondKey && secondKey === "(none)"))
  );
}
