import isValidWireGuardInterfaceIdentity from "./identity.mjs";

function isPort(value) {
  const port = Number(value);
  return /^\d+$/u.test(value) && Number.isSafeInteger(port) && port > 0 && port <= 65_535;
}

export default function isValidWireGuardInterfaceRow(name, values) {
  return (
    isValidWireGuardInterfaceIdentity(name, values[0], values[1]) &&
    (values[2] === "off" || values[2] === "0" || isPort(values[2])) &&
    /^(?:off|0x[0-9a-f]+)$/iu.test(values[3])
  );
}
