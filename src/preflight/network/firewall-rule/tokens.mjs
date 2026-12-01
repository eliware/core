export default function tokenizeFirewallRule(rule) {
  return [...rule.matchAll(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\S+/gu)].map(([token]) => token);
}
