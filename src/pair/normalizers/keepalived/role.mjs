export default function normalizeRole(text) {
  return text.replace(/^\s*state\s+(MASTER|BACKUP)$/gmu, "    state <role>");
}
