import parseFirewallRuleFields from "./rule-fields.mjs";
import parseFirewallCounter from "./counter.mjs";
import parseFirewallChain from "./chains.mjs";

export default function parseFirewallRules(output) {
  let table = "filter";
  const chains = [];
  const rules = [];
  for (const line of output.split(/\r?\n/u)) {
    if (line.startsWith("*") && line.length > 1) {
      table = line.slice(1);
      continue;
    }
    const chain = parseFirewallChain(line, table);
    if (chain) {
      chains.push(chain);
      continue;
    }
    const match = /^(\[\d+:\d+\])\s+-A\s+(\S+)(?:\s+(.*))?$/u.exec(line);
    if (!match) continue;
    rules.push({
      table,
      chain: match[2],
      ...parseFirewallCounter(match[1]),
      ...parseFirewallRuleFields(match[3] ?? ""),
    });
  }
  return { totals: { chains: chains.length, rules: rules.length }, chains, rules };
}
