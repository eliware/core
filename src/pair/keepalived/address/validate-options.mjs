import isUsableVirtualAddress from "./policy.mjs";
import parseAddressOptions from "./options.mjs";

export default function validateVirtualAddressOptions(line) {
  const tokens = parseAddressOptions(line);
  if (!tokens.length) return { address: null, validAddress: false, invalidOptions: false };
  const address = tokens[0];
  if (!isUsableVirtualAddress(address))
    return { address, validAddress: false, invalidOptions: false };
  let invalidOptions = false;
  for (let index = 1; index < tokens.length; index += 1) {
    if (["label", "dev", "scope", "broadcast", "preferred_lft"].includes(tokens[index])) {
      index += 1;
      if (!tokens[index]) invalidOptions = true;
    } else if (tokens[index] !== "notrack") invalidOptions = true;
  }
  return { address, validAddress: true, invalidOptions };
}
