import isPublicAddress from "./address.mjs";
import isPublicHostname from "./hostname.mjs";

export default function isPublicHost(hostname) {
  const host = (hostname.startsWith("[") ? hostname.slice(1, -1) : hostname).toLowerCase();
  const addressIsPublic = isPublicAddress(host);
  if (addressIsPublic !== undefined) return addressIsPublic;
  return isPublicHostname(host);
}
