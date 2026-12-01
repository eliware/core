export default function expandGenerateField(value) {
  return value.replace(/\$\{[+-]?\d+(?:,\d+(?:,[doxXn])?)?\}|\$/gu, "1");
}
