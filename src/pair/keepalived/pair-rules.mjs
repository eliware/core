import validateAddresses from "./pair-rules/addresses.mjs";
import validateInstanceSet from "./pair-rules/instances.mjs";
import validatePeers from "./pair-rules/peers.mjs";
import validatePriorities from "./pair-rules/priorities.mjs";
import validateRoles from "./pair-rules/roles.mjs";
import validateRouterIds from "./pair-rules/router-ids.mjs";

export default function validateKeepalivedPair(left, right, first, second) {
  const errors = validateInstanceSet(first, second);
  for (const [name, a] of first) {
    const b = second.get(name);
    errors.push(...validateAddresses(name, a, b));
    if (!b) {
      errors.push(`Keepalived partner is missing ${name}.`);
      continue;
    }
    errors.push(...validatePeers(name, a, b));
    errors.push(...validateRoles(name, a, b));
    errors.push(...validatePriorities(name, a, b));
  }
  errors.push(...validateRouterIds(left, right));
  return errors;
}
