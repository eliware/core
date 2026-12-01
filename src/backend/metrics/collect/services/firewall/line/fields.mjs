import parseFirewallTarget from "./fields/target.mjs";
import parseFirewallNetworkFields from "./fields/network.mjs";
import parseFirewallInterfaceFields from "./fields/interfaces.mjs";

export default function mapFirewallRuleFields(args) {
  return {
    ...parseFirewallTarget(args),
    ...parseFirewallNetworkFields(args),
    ...parseFirewallInterfaceFields(args),
  };
}
