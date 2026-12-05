import parseIpv4Octets from "./ipv4-octets.mjs";
import isSpecialPurposeIpv4 from "./special-ipv4-policy.mjs";

export default function isPublicIpv4(host) {
  return !isSpecialPurposeIpv4(parseIpv4Octets(host));
}
