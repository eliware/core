import isPublicHostname from "./hostname.mjs";

export default function isPublicHost(host) {
  return isPublicHostname(host);
}
