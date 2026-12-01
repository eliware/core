import isValidBindDirective from "./directive.mjs";

export default function validateBindDirective(value) {
  if (!/^bind(?:\s|$)/u.test(value)) return null;
  return isValidBindDirective(value);
}
