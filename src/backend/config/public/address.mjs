import { isIP } from "node:net";
import isPublicIpv4 from "./address/ipv4.mjs";
import isPublicIpv6 from "./address/ipv6.mjs";

export default function isPublicAddress(host) {
  const version = isIP(host);
  if (version === 4) return isPublicIpv4(host);
  if (version === 6) return isPublicIpv6(host);
  return undefined;
}
