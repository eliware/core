import parseWireGuardNumber from "../number.mjs";

export default function isValidWireGuardPeerPort(value) {
  if (!/^\d+$/u.test(value)) return false;
  const port = parseWireGuardNumber(value);
  return port !== null && port > 0 && port <= 65_535;
}
