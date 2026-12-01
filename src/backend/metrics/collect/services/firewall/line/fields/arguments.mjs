export default function parseFirewallArguments(line) {
  return line.match(/(?:"[^"]*"|\S+)/gu)?.map((field) => field.replace(/^"|"$/gu, "")) ?? [];
}
