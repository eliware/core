import isPublicAddress from "./address.mjs";

export default function isPublicHost(hostname) {
  const host = (hostname.startsWith("[") ? hostname.slice(1, -1) : hostname).toLowerCase();
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".lan") ||
    [".example", ".invalid", ".test", ".onion", ".alt", ".arpa"].some((suffix) =>
      host.endsWith(suffix),
    )
  ) {
    return false;
  }
  const addressIsPublic = isPublicAddress(host);
  if (addressIsPublic !== undefined) return addressIsPublic;
  if (host.includes(":")) return false;
  if (!host.includes(".")) return false;
  return true;
}
