import parseFirewallRuleFields from "./rule-fields.mjs";

function counter(value) {
  const [, packets, bytes] = /^\[(\d+):(\d+)\]$/u.exec(value);
  return { packets: Number(packets), bytes: Number(bytes) };
}

export default function parseFirewallRules(output) {
  let table = "filter";
  const chains = [];
  const rules = [];
  for (const line of output.split(/\r?\n/u)) {
    if (line.startsWith("*") && line.length > 1) {
      table = line.slice(1);
      continue;
    }
    const chain = /^:([^\s]+)\s+(\S+)\s+(\[\d+:\d+\])$/u.exec(line);
    if (chain) {
      chains.push({ table, chain: chain[1], policy: chain[2], ...counter(chain[3]) });
      continue;
    }
    const match = /^(\[\d+:\d+\])\s+-A\s+(\S+)(?:\s+(.*))?$/u.exec(line);
    if (!match) continue;
    rules.push({
      table,
      chain: match[2],
      ...counter(match[1]),
      ...parseFirewallRuleFields(match[3] ?? ""),
    });
  }
  return { totals: { chains: chains.length, rules: rules.length }, chains, rules };
}
