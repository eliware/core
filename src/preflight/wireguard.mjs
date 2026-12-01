import parseWireguard from "./wireguard/parse.mjs";
import validateWireguardSections from "./wireguard/validation.mjs";

export default function validateWireguard(file, text) {
  const parsed = parseWireguard(text);
  return [...parsed.errors, ...validateWireguardSections(parsed.sections)].map(
    (message) => `FAIL ${file}: ${message}.`,
  );
}
