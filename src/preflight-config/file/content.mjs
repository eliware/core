import parseConfigFile from "../../config-parser.mjs";
import validateKea from "../../preflight/kea.mjs";
import validateWireguard from "../../preflight/wireguard.mjs";

export default function validateFileContent(file, text) {
  const errors = [];
  if (text.includes("\0")) errors.push(`FAIL ${file}: file contains a null byte.`);
  if (/^etc\/kea\/.+\.conf$/u.test(file)) {
    const parsed = parseConfigFile(file, text);
    if (parsed.error) errors.push(`FAIL ${file}: ${parsed.error}.`);
    else
      errors.push(...validateKea(file, parsed.value).map((message) => `FAIL ${file}: ${message}.`));
  }
  if (file === "etc/wireguard/wg0.conf") errors.push(...validateWireguard(file, text));
  return errors;
}
