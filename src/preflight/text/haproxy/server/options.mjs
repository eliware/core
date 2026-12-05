import validateCountOption from "./options/count.mjs";
import validateDurationOption from "./options/duration.mjs";
import validatePortOption from "./options/port.mjs";
import validateVerifyOption from "./options/verify.mjs";

const flags = new Set([
  "agent-check",
  "backup",
  "check",
  "check-ssl",
  "check-send-proxy",
  "disabled",
  "enabled",
  "send-proxy",
  "send-proxy-v2",
  "send-proxy-v2-ssl",
  "ssl",
  "stick",
]);
const valueOptions = new Set([
  "agent-addr",
  "agent-inter",
  "agent-port",
  "agent-send",
  "alpn",
  "ca-file",
  "check-sni",
  "ciphers",
  "crt",
  "error-limit",
  "fall",
  "id",
  "init-addr",
  "init-state",
  "inter",
  "maxconn",
  "maxqueue",
  "minconn",
  "on-error",
  "on-marked-down",
  "port",
  "resolve-opts",
  "resolve-prefer",
  "resolvers",
  "rise",
  "sni",
  "slowstart",
  "source",
  "track",
  "usesrc",
  "verify",
  "verifyhost",
  "weight",
]);
const validators = [
  validateCountOption,
  validateDurationOption,
  validatePortOption,
  validateVerifyOption,
];

export default function isValidServerOptions(options) {
  for (let index = 0; index < options.length; index += 1) {
    const option = options[index];
    if (flags.has(option)) continue;
    const argument = options[index + 1];
    if (!valueOptions.has(option) || !argument) return false;
    if (validators.some((validate) => validate(option, argument) === false)) return false;
    index += 1;
  }
  return true;
}
