import validateShellBlocks from "./shell/blocks.mjs";
import validateShellHeaderAndQuotes from "./shell/header-and-quotes.mjs";

export default function validateShell(file, text) {
  const { errors, normalized } = validateShellHeaderAndQuotes(file, text);
  return [...errors, ...validateShellBlocks(file, normalized)];
}
