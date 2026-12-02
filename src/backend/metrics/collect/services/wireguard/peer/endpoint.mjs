import { isIP } from "node:net";
import isValidWireGuardPeerPort from "./port.mjs";
import parseWireGuardPeerEndpoint from "./endpoint/parser.mjs";

export default function isValidWireGuardPeerEndpoint(value) {
  if (value === "(none)") return true;
  const endpoint = parseWireGuardPeerEndpoint(value);
  if (!endpoint || !isValidWireGuardPeerPort(endpoint.port)) return false;
  if (endpoint.bracketed) return isIP(endpoint.host) === 6;
  return isIP(endpoint.host) === 4 || isValidWireGuardPeerHostname(endpoint.host);
}

function isValidWireGuardPeerHostname(host) {
  const hostname = host.endsWith(".") ? host.slice(0, -1) : host;
  if (!hostname || hostname.length > 253 || /^\d+(?:\.\d+){3}$/u.test(hostname)) return false;
  return hostname
    .split(".")
    .every((label) => /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/u.test(label));
}
