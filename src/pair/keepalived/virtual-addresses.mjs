import validateVirtualAddressOptions from "./address/validate-options.mjs";
import extractVirtualAddressBlock from "./address/block.mjs";

export default function parseVirtualAddresses(body) {
  const block = extractVirtualAddressBlock(body);
  if (block === null) return { valid: [], invalid: ["missing"] };
  const valid = [];
  const invalid = [];
  for (const line of block.split(/\r?\n/u)) {
    const result = validateVirtualAddressOptions(line);
    if (!result.address) continue;
    if (!result.validAddress) invalid.push(result.address);
    else valid.push(result.address);
    if (result.invalidOptions) invalid.push(result.address);
  }
  if (valid.length === 0) invalid.push("missing");
  return { valid: valid.sort(), invalid };
}
