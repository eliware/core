function getValue(args, names) {
  const index = args.findIndex((value) => names.includes(value));
  return index < 0 ? undefined : args[index + 1];
}

export default function parseFirewallNetworkFields(args) {
  return {
    protocol: getValue(args, ["-p", "--protocol"]),
    source: getValue(args, ["-s", "--source"]),
    destination: getValue(args, ["-d", "--destination"]),
  };
}
