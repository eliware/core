import parseWireGuardNumber from "../number.mjs";

export default function parseWireGuardInterface(name, values) {
  return { interface: name, listenPort: parseWireGuardNumber(values[2]) };
}
