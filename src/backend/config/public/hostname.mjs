export default function isPublicHostname(host) {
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
  const hostname = host.endsWith(".") ? host.slice(0, -1) : host;
  if (!hostname.includes(".") || hostname.length > 253) return false;
  return hostname
    .split(".")
    .every((label) => label.length <= 63 && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/iu.test(label));
}
