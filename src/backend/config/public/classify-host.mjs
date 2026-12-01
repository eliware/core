import classifyHostPolicy from "./host-classifier.mjs";
import normalizePublicHost from "./hostname/normalize.mjs";

export default function classifyPublicHost(value) {
  const host = normalizePublicHost(value);
  return classifyHostPolicy(host);
}
