import parseWireGuardInterface from "./parser.mjs";

export default function collectWireGuardInterfaces(entries) {
  return entries
    .filter((entry) => entry.type === "interface")
    .map(({ name, values }) => parseWireGuardInterface(name, values));
}
