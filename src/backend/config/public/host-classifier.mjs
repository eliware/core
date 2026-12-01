import isPublicAddress from "./address/classify.mjs";
import isPublicHost from "./host.mjs";

export default function classifyHostPolicy(host) {
  const addressIsPublic = isPublicAddress(host);
  return addressIsPublic === undefined ? isPublicHost(host) : addressIsPublic;
}
