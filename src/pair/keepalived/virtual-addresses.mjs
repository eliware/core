import isUsableVirtualAddress from "./address/policy.mjs";
import parseAddressOptions from "./address/options.mjs";
import extractVirtualAddressBlock from "./address/block.mjs";

export default function parseVirtualAddresses(body) {
  const block = extractVirtualAddressBlock(body);
  if (block === null) return { valid: [], invalid: ["missing"] };
  const valid = [];
  const invalid = [];
  for (const line of block.split(/\r?\n/u)) {
    const tokens = parseAddressOptions(line);
    if (!tokens.length) continue;
    if (!isUsableVirtualAddress(tokens[0])) {
      invalid.push(tokens[0]);
      continue;
    }
    valid.push(tokens[0]);
    for (let index = 1; index < tokens.length; index += 1) {
      if (["label", "dev", "scope", "broadcast", "preferred_lft"].includes(tokens[index])) {
        index += 1;
        if (!tokens[index]) invalid.push(tokens[0]);
      } else if (tokens[index] !== "notrack") invalid.push(tokens[0]);
    }
  }
  if (valid.length === 0) invalid.push("missing");
  return { valid: valid.sort(), invalid };
}
