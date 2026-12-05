export default function validateVerifyOption(option, value) {
  if (option !== "verify") return null;
  return ["none", "required", "optional"].includes(value);
}
