import { isIP } from "node:net";
import isValidWireGuardPeerPort from "./port.mjs";
import parseWireGuardPeerEndpoint from "./endpoint/parser.mjs";

export default function isValidWireGuardPeerEndpoint(value) {
  if (value === "(none)") return true;
  const endpoint = parseWireGuardPeerEndpoint(value);
  if (!endpoint || !isValidWireGuardPeerPort(endpoint.port)) return false;
  if (endpoint.bracketed) return isIP(endpoint.host) === 6;
  return endpoint.host.length <= 253;
}
