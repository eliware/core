import isPublicIpv4 from "./ipv4.mjs";
import convertMappedIpv4 from "./mapped.mjs";
import isPublicIpv6Policy from "./ipv6-policy.mjs";

export default function isPublicIpv6(host) {
  const mappedAddress = convertMappedIpv4(host);
  if (mappedAddress !== null) return isPublicIpv4(mappedAddress);
  return isPublicIpv6Policy(host);
}
