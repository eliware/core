import mapWireGuardInterface from "./map-entry.mjs";
import isValidWireGuardInterfaceRow from "./validation.mjs";

export default function parseWireGuardInterfaceLine(name, values) {
  if (!isValidWireGuardInterfaceRow(name, values)) return null;
  return mapWireGuardInterface(name, values);
}
