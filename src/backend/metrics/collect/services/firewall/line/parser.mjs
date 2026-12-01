import parseFirewallChain from "./chain.mjs";
import parseFirewallTableMarker from "./table.mjs";
import parseFirewallRule from "./rule.mjs";

export default function parseFirewallTableLine(line, table) {
  const marker = parseFirewallTableMarker(line);
  if (marker) return { table: marker };
  const chain = parseFirewallChain(line, table);
  if (chain) return { table, chain };
  const rule = parseFirewallRule(line, table);
  return rule ? { table, rule } : { table };
}
