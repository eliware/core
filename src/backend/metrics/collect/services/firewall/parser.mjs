import parseFirewallTableLine from "./line/parser.mjs";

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
  const declaredChains = new Set(chains.map(({ table: name, chain }) => `${name}:${chain}`));
  const validRules = rules.filter(({ table: name, chain }) =>
    declaredChains.has(`${name}:${chain}`),
  );
  return { totals: { chains: chains.length, rules: validRules.length }, chains, rules: validRules };
}
