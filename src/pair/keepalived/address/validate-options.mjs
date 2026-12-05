import parseAddressOptions from "./options.mjs";
import validateVirtualAddress from "./validation.mjs";

export default function validateVirtualAddressOptions(line) {
  return validateVirtualAddress(parseAddressOptions(line));
}
