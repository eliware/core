import isUsableVirtualAddress from "./policy.mjs";
import parseAddressOptions from "./options.mjs";
import hasInvalidAddressOptions from "./options-policy.mjs";

export default function validateVirtualAddressOptions(line) {
  const tokens = parseAddressOptions(line);
  if (!tokens.length) return { address: null, validAddress: false, invalidOptions: false };
  const address = tokens[0];
  if (!isUsableVirtualAddress(address))
    return { address, validAddress: false, invalidOptions: false };
  return { address, validAddress: true, invalidOptions: hasInvalidAddressOptions(tokens) };
}
