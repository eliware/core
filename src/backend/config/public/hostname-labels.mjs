export default function validateHostnameLabels(hostname) {
  if (!hostname.includes(".") || hostname.length > 253) return false;
  return hostname
    .split(".")
    .every((label) => label.length <= 63 && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/iu.test(label));
}
