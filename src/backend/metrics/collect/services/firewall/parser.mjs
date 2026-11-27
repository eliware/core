import parseFirewallTableLine from "./table-parser.mjs";

export default function parseFirewallRules(output) {
  let table = "filter";
  const chains = [];
  const rules = [];
  for (const line of output.split(/\r?\n/u)) {
    const parsed = parseFirewallTableLine(line, table);
    table = parsed.table;
    if (parsed.chain) chains.push(parsed.chain);
    if (parsed.rule) rules.push(parsed.rule);
  }
  return { totals: { chains: chains.length, rules: rules.length }, chains, rules };
}
