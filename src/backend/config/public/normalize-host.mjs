export default function normalizePublicHost(value) {
  return (value.startsWith("[") && value.endsWith("]") ? value.slice(1, -1) : value).toLowerCase();
}
