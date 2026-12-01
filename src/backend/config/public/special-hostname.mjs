export default function isSpecialHostname(hostname) {
  return (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname.endsWith(".lan") ||
    [".example", ".invalid", ".test", ".onion", ".alt", ".arpa"].some((suffix) =>
      hostname.endsWith(suffix),
    )
  );
}
