import parseFirewallChain from "./chain.mjs";
import parseFirewallRule from "./rule.mjs";

export default function parseFirewallEntryLine(line, table) {
  const chain = parseFirewallChain(line, table);
  if (chain) return { chain };
  const rule = parseFirewallRule(line, table);
  return rule ? { rule } : null;
}
