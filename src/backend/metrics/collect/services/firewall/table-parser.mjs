import parseFirewallRuleFields from "./rule-fields.mjs";
import parseFirewallCounter from "./counter.mjs";
import parseFirewallChain from "./chains.mjs";

export default function parseFirewallTableLine(line, table) {
  if (line.startsWith("*") && line.length > 1) return { table: line.slice(1) };
  const chain = parseFirewallChain(line, table);
  if (chain) return { table, chain };
  const match = /^(\[\d+:\d+\])\s+-A\s+(\S+)(?:\s+(.*))?$/u.exec(line);
  if (!match) return { table };
  return {
    table,
    rule: {
      table,
      chain: match[2],
      ...parseFirewallCounter(match[1]),
      ...parseFirewallRuleFields(match[3] ?? ""),
    },
  };
}
