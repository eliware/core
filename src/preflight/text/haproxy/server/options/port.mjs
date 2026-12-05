const portOptions = new Set(["port", "agent-port"]);

export default function validatePortOption(option, value) {
  if (!portOptions.has(option)) return null;
  return /^\d+$/u.test(value) && Number(value) >= 1 && Number(value) <= 65_535;
}
