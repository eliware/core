import parseFirewallRuleFields from "./rule-fields.mjs";
import parseFirewallCounter from "./counter.mjs";

export default function parseFirewallRule(line, table) {
  const match = /^(\[\d+:\d+\])\s+-A\s+(\S+)(?:\s+(.*))?$/u.exec(line);
  if (!match) return null;
  return {
    table,
    chain: match[2],
    ...parseFirewallCounter(match[1]),
    ...parseFirewallRuleFields(match[3] ?? ""),
  };
}
