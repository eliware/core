import getMappedIpv4Policy from "./mapped-policy.mjs";
import isPublicIpv6Policy from "./ipv6-policy.mjs";

export default function isPublicIpv6(host) {
  const mappedPolicy = getMappedIpv4Policy(host);
  if (mappedPolicy !== null) return mappedPolicy;
  return isPublicIpv6Policy(host);
}
