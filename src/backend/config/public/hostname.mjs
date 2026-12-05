import isAllowedPublicHostname from "./hostname/policy.mjs";

export default function isPublicHostname(host) {
  return isAllowedPublicHostname(host);
}
