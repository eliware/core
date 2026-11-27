function counter(value) {
  const [, packets, bytes] = /^\[(\d+):(\d+)\]$/u.exec(value);
  return { packets: Number(packets), bytes: Number(bytes) };
}

function fields(line) {
  return line.match(/(?:"[^"]*"|\S+)/gu)?.map((field) => field.replace(/^"|"$/gu, "")) ?? [];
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
    const args = fields(match[3] ?? "");
    const get = (...names) => {
      const index = args.findIndex((value) => names.includes(value));
      return index < 0 ? undefined : args[index + 1];
    };
    rules.push({
      table,
      chain: match[2],
      ...counter(match[1]),
      target: get("-j", "--jump"),
      protocol: get("-p", "--protocol"),
      source: get("-s", "--source"),
      destination: get("-d", "--destination"),
      input: get("-i", "--in-interface"),
      output: get("-o", "--out-interface"),
    });
  }
  return { totals: { chains: chains.length, rules: rules.length }, chains, rules };
}
