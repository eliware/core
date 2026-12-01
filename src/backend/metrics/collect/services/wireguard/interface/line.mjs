import mapWireGuardInterface from "./map-entry.mjs";

const interfacePattern = /^[A-Za-z0-9_.-]{1,15}$/u;
const keyPattern = /^[A-Za-z0-9+/]{43}=$/u;

function isPort(value) {
  const port = Number(value);
  return /^\d+$/u.test(value) && Number.isSafeInteger(port) && port > 0 && port <= 65_535;
}

export default function parseWireGuardInterfaceLine(name, values) {
  if (
    !interfacePattern.test(name) ||
    !keyPattern.test(values[0]) ||
    !keyPattern.test(values[1]) ||
    !(values[2] === "off" || values[2] === "0" || isPort(values[2])) ||
    !/^(?:off|0x[0-9a-f]+)$/iu.test(values[3])
  )
    return null;
  return mapWireGuardInterface(name, values);
}
