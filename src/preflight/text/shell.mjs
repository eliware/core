import validateShellBlocks from "./shell/blocks.mjs";

export default function validateShell(file, text) {
  const errors = [];
  let quote = "";
  let escaped = false;
  const normalized = text.replace(/\\\r?\n/gu, "");
  for (const line of normalized.split(/\r?\n/u)) {
    for (const char of line) {
      if (escaped) escaped = false;
      else if (char === "\\" && quote !== "'") escaped = true;
      else if (quote && char === quote) quote = "";
      else if (!quote && (char === "'" || char === '"' || char === "`")) quote = char;
    }
  }
  if (quote) errors.push(`FAIL ${file}: quoted string is not closed.`);
  if (!/^#!(?:\/usr\/bin\/env\s+)?(?:\/bin\/)?(?:ba)?sh\b/mu.test(text))
    errors.push(`FAIL ${file}: a shell interpreter line is required.`);
  return [...errors, ...validateShellBlocks(file, normalized)];
}
