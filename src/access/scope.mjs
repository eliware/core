export default function scope(value) {
  return ["read", "deploy", "maintenance", "recovery"].includes(value);
}
