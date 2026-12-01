import dispatchWireGuardRow from "./row-dispatch.mjs";

export default function parseWireGuardLine(line) {
  if (!line) return null;
  const [name, ...values] = line.split("\t");
  return dispatchWireGuardRow(name, values);
}
