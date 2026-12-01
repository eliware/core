import parseFirewallArguments from "./fields/arguments-parser.mjs";
import mapFirewallRuleFields from "./fields.mjs";

export default function parseFirewallRuleFields(line) {
  return mapFirewallRuleFields(parseFirewallArguments(line));
}
