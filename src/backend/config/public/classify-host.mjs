import isPublicAddress from "./address.mjs";
import isPublicHost from "./host.mjs";

export default function classifyPublicHost(value) {
  const host = (
    value.startsWith("[") && value.endsWith("]") ? value.slice(1, -1) : value
  ).toLowerCase();
  const addressIsPublic = isPublicAddress(host);
  if (addressIsPublic !== undefined) return addressIsPublic;
  return isPublicHost(host);
}
