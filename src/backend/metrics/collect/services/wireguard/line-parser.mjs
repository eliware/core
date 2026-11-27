export default function parseWireGuardLine(line) {
  if (!line) return null;
  const [name, ...values] = line.split("\t");
  if (values.length === 4) return { type: "interface", name, values };
  if (values.length === 8) return { type: "peer", name, values };
  return null;
}
