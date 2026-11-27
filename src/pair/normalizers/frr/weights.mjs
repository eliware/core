export default function normalizeFrrWeights(text) {
  return text.replace(/(\bweight\s+)\d+/gu, "$1<ha-weight>");
}
