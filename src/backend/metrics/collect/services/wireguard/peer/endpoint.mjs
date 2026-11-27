import { isIP } from "node:net";
import isValidWireGuardPeerPort from "./port.mjs";

export default function isValidWireGuardPeerEndpoint(value) {
  if (value === "(none)") return true;
  const match = /^(?:\[([^\]]+)\]|([^:\s]+)):(\d+)$/u.exec(value);
  if (!match || !isValidWireGuardPeerPort(match[3])) return false;
  const host = match[1] ?? match[2];
  if (match[1]) return isIP(host) === 6;
  return host.length <= 253;
}
