function getValue(args, names) {
  const index = args.findIndex((value) => names.includes(value));
  return index < 0 ? undefined : args[index + 1];
}

export default function parseFirewallInterfaceFields(args) {
  return {
    input: getValue(args, ["-i", "--in-interface"]),
    output: getValue(args, ["-o", "--out-interface"]),
  };
}
