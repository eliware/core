import normalizePublicHost from "./normalize-host.mjs";
import validateHostnameLabels from "./hostname-labels.mjs";
import isSpecialHostname from "./special-hostname.mjs";

export default function isPublicHostname(host) {
  const normalized = normalizePublicHost(host);
  if (isSpecialHostname(normalized)) return false;
  return validateHostnameLabels(normalized);
}
