import tokenizeFirewallRule from "./firewall-rule/tokens.mjs";
import hasValidFirewallRuleOptions from "./firewall-rule/options.mjs";
import hasValidFirewallRuleTarget from "./firewall-rule/targets.mjs";

export default function hasFirewallRuleAction(rule) {
  const tokens = tokenizeFirewallRule(rule);
  return hasValidFirewallRuleOptions(tokens) && hasValidFirewallRuleTarget(tokens);
}
