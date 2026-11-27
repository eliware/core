function fields(line) {
  return line.match(/(?:"[^"]*"|\S+)/gu)?.map((field) => field.replace(/^"|"$/gu, "")) ?? [];
}

export default function parseFirewallRuleFields(line) {
  const args = fields(line);
  const get = (...names) => {
    const index = args.findIndex((value) => names.includes(value));
    return index < 0 ? undefined : args[index + 1];
  };
  return {
    target: get("-j", "--jump"),
    protocol: get("-p", "--protocol"),
    source: get("-s", "--source"),
    destination: get("-d", "--destination"),
    input: get("-i", "--in-interface"),
    output: get("-o", "--out-interface"),
  };
}
