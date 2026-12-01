export default function readFirewallFieldValue(args, names) {
  const index = args.findIndex((value) => names.includes(value));
  return index < 0 ? undefined : args[index + 1];
}
