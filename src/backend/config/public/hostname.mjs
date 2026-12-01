import normalizePublicHost from "./hostname/normalize.mjs";
import validateHostnameLabels from "./hostname/labels.mjs";
import isSpecialHostname from "./hostname/special.mjs";

export default function isPublicHostname(host) {
  const normalized = normalizePublicHost(host);
  if (isSpecialHostname(normalized)) return false;
  return validateHostnameLabels(normalized);
}
