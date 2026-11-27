import stripShellText from "./strip.mjs";

export default function validateShellBlocks(file, text) {
  const structural = stripShellText(text);
  const stack = [];
  const errors = [];
  for (const token of structural.match(/\b(?:if|fi|for|while|until|select|done|case|esac)\b/gu) ??
    []) {
    if (["if", "for", "while", "until", "select", "case"].includes(token)) stack.push(token);
    else {
      const expected = { fi: "if", done: ["for", "while", "until", "select"], esac: "case" }[token];
      if (Array.isArray(expected) ? !expected.includes(stack.pop()) : stack.pop() !== expected)
        errors.push(`FAIL ${file}: unmatched ${token} keyword.`);
    }
  }
  for (const token of stack) errors.push(`FAIL ${file}: unmatched ${token} keyword.`);
  return errors;
}
