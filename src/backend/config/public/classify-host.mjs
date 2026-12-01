import isPublicAddress from "./address.mjs";
import isPublicHost from "./host.mjs";
import normalizePublicHost from "./hostname/normalize.mjs";

export default function classifyPublicHost(value) {
  const host = normalizePublicHost(value);
  const addressIsPublic = isPublicAddress(host);
  if (addressIsPublic !== undefined) return addressIsPublic;
  return isPublicHost(host);
}
