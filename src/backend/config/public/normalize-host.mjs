export default function normalizePublicHost(value) {
  const unwrapped = value.startsWith("[") && value.endsWith("]") ? value.slice(1, -1) : value;
  const lowercase = unwrapped.toLowerCase();
  return lowercase.endsWith(".") ? lowercase.slice(0, -1) : lowercase;
}
