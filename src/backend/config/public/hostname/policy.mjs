import validateHostnameLabels from "./labels.mjs";
import isSpecialHostname from "./special.mjs";

export default function isAllowedPublicHostname(host) {
  return !isSpecialHostname(host) && validateHostnameLabels(host);
}
