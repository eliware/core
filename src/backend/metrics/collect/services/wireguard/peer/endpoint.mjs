import { isIP } from "node:net";
import parseWireGuardNumber from "../number.mjs";

function isPort(value) {
  const port = parseWireGuardNumber(value);
  return port !== null && port > 0 && port <= 65_535;
}

export default function isValidWireGuardPeerEndpoint(value) {
  if (value === "(none)") return true;
  const match = /^(?:\[([^\]]+)\]|([^:\s]+)):(\d+)$/u.exec(value);
  if (!match || !isPort(match[3])) return false;
  const host = match[1] ?? match[2];
  if (match[1]) return isIP(host) === 6;
  return host.length <= 253;
}
