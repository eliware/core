import { isIP } from "node:net";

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

export default function isValidWireGuardAllowedIPs(value) {
  return value === "(none)" || (value.length > 0 && value.split(",").every(isAllowedAddress));
}
