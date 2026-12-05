import isPublicHostname from "./hostname.mjs";
import normalizePublicHost from "./hostname/normalize.mjs";

export default function isPublicHost(host) {
  return isPublicHostname(normalizePublicHost(host));
}
