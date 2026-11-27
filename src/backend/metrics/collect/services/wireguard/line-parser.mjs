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

function parseInterface(name, values) {
  if (
    !interfacePattern.test(name) ||
    !keyPattern.test(values[0]) ||
    !keyPattern.test(values[1]) ||
    !(values[2] === "off" || values[2] === "0" || isPort(values[2])) ||
    !/^(?:off|0x[0-9a-f]+)$/iu.test(values[3])
  )
    return null;
  return { type: "interface", name, values };
}

function parsePeer(interfaceName, values) {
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

export default function parseWireGuardLine(line) {
  if (!line) return null;
  const [name, ...values] = line.split("\t");
  if (values.length === 4) return parseInterface(name, values);
  if (values.length === 8) return parsePeer(name, values);
  return null;
}
