import isValidServerAddress from "./address.mjs";
import isValidServerOptions from "./options.mjs";

export default function isValidServerDirective(value) {
  const [, name, address, ...options] = value.trim().split(/\s+/u);
  if (!/^[A-Za-z0-9][A-Za-z0-9_.-]*$/u.test(name ?? "") || !isValidServerAddress(address ?? ""))
    return false;
  return isValidServerOptions(options);
}
