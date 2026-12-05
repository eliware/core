const countOptions = new Set([
  "fall",
  "rise",
  "weight",
  "maxconn",
  "maxqueue",
  "minconn",
  "error-limit",
]);

export default function validateCountOption(option, value) {
  if (!countOptions.has(option)) return null;
  return /^\d+$/u.test(value);
}
