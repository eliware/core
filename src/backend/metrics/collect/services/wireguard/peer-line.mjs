import { isIP } from "node:net";

const interfacePattern = /^[A-Za-z0-9_.-]{1,15}$/u;
const keyPattern = /^[A-Za-z0-9+/]{43}=$/u;

function isKey(value) {
  return value === "(none)" || keyPattern.test(value);
}

function isCount(value) {
  return /^\d+$/u.test(value) && Number.isSafeInteger(Number(value));
}

function isPort(value) {
  return isCount(value) && Number(value) > 0 && Number(value) <= 65_535;
}

function isEndpoint(value) {
  if (value === "(none)") return true;
  const match = /^(?:\[([^\]]+)\]|([^:\s]+)):(\d+)$/u.exec(value);
  if (!match || !isPort(match[3])) return false;
  const host = match[1] ?? match[2];
  if (match[1]) return isIP(host) === 6;
  return host.length <= 253;
}

function isAllowedAddress(value) {
  const [address, prefix, extra] = value.split("/");
  const version = isIP(address);
  return (
    version !== 0 &&
    extra === undefined &&
    /^\d+$/u.test(prefix ?? "") &&
    Number(prefix) <= (version === 4 ? 32 : 128)
  );
}

function isAllowedIPs(value) {
  return value === "(none)" || value.split(",").every(isAllowedAddress);
}

export default function parseWireGuardPeerLine(interfaceName, values) {
  if (
    !interfacePattern.test(interfaceName) ||
    !keyPattern.test(values[0]) ||
    !isKey(values[1]) ||
    !isEndpoint(values[2]) ||
    !isAllowedIPs(values[3]) ||
    !isCount(values[4]) ||
    !isCount(values[5]) ||
    !isCount(values[6]) ||
    !(values[7] === "off" || isCount(values[7]))
  )
    return null;
  return { type: "peer", interfaceName, values };
}
