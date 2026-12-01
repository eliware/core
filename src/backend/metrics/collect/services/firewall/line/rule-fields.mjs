import parseFirewallArguments from "./fields/arguments-parser.mjs";
import parseFirewallTarget from "./fields/target.mjs";
import parseFirewallNetworkFields from "./fields/network.mjs";
import parseFirewallInterfaceFields from "./fields/interfaces.mjs";

export default function parseFirewallRuleFields(line) {
  const args = parseFirewallArguments(line);
  return {
    ...parseFirewallTarget(args),
    ...parseFirewallNetworkFields(args),
    ...parseFirewallInterfaceFields(args),
  };
}
