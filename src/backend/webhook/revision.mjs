export default function validRevision(value) {
  return typeof value === "string" && /^(?!0+$)[a-f0-9]{40}$/u.test(value);
}
