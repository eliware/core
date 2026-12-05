import isPublicIpv4 from "./ipv4.mjs";
import convertMappedIpv4 from "./mapped.mjs";

export default function getMappedIpv4Policy(host) {
  const mappedAddress = convertMappedIpv4(host);
  return mappedAddress === null ? null : isPublicIpv4(mappedAddress);
}
