import isValidServerDirective from "./server/directive.mjs";

export default function validateServerDirective(value) {
  if (!/^server(?:\s|$)/u.test(value)) return null;
  return isValidServerDirective(value);
}
