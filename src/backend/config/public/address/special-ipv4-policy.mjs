import isReservedIpv4 from "./special-ipv4/reserved.mjs";
import isPrivateIpv4 from "./special-ipv4/private.mjs";
import isDocumentationIpv4 from "./special-ipv4/documentation.mjs";
import isSpecialIpv4 from "./special-ipv4/special.mjs";

export default function isSpecialPurposeIpv4(octets) {
  return [isReservedIpv4, isPrivateIpv4, isDocumentationIpv4, isSpecialIpv4].some((policy) =>
    policy(octets),
  );
}
