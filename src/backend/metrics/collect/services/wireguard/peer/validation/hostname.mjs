export default function isValidWireGuardPeerHostname(host) {
  const hostname = host.endsWith(".") ? host.slice(0, -1) : host;
  if (!hostname || hostname.length > 253 || /^\d+(?:\.\d+)+$/u.test(hostname)) return false;
  return hostname
    .split(".")
    .every((label) => /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/u.test(label));
}
