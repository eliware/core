import normalizePublicHost from "./hostname/normalize.mjs";
import isAllowedPublicHostname from "./hostname/policy.mjs";

export default function isPublicHostname(host) {
  const normalized = normalizePublicHost(host);
  return isAllowedPublicHostname(normalized);
}
