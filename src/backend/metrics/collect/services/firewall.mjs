import parseFirewallRules from "./firewall/parser.mjs";

export default async function collectFirewall({ run, timeoutMs }) {
  const { stdout } = await run("iptables-save", ["-c"], { timeout: timeoutMs });
  return parseFirewallRules(stdout);
}
