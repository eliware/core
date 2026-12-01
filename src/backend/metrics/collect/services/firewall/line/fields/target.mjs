export default function parseFirewallTarget(args) {
  const index = args.findIndex((value) => ["-j", "--jump"].includes(value));
  return { target: index < 0 ? undefined : args[index + 1] };
}
