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
  return !host.includes(":") && host.includes(".");
}
