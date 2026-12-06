export default function normalizePriority(text) {
  return text.replace(/^\s*priority\s+\d+$/gmu, "    priority <priority>");
}
