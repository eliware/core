import normalizePublicHost from "./normalize-host.mjs";
import validateHostnameLabels from "./hostname-labels.mjs";

export default function isPublicHostname(host) {
  const normalized = normalizePublicHost(host);
  if (
    normalized === "localhost" ||
    normalized.endsWith(".localhost") ||
    normalized.endsWith(".local") ||
    normalized.endsWith(".internal") ||
    normalized.endsWith(".lan") ||
    [".example", ".invalid", ".test", ".onion", ".alt", ".arpa"].some((suffix) =>
      normalized.endsWith(suffix),
    )
  ) {
    return false;
  }
  return validateHostnameLabels(normalized);
}
