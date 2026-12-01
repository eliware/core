const valueOptions = new Set(["label", "dev", "scope", "broadcast", "preferred_lft"]);

export default function hasInvalidAddressOptions(tokens) {
  for (let index = 1; index < tokens.length; index += 1) {
    if (valueOptions.has(tokens[index])) {
      index += 1;
      if (!tokens[index]) return true;
    } else if (tokens[index] !== "notrack") return true;
  }
  return false;
}
