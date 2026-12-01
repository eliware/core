import hasFirewallRuleAction from "../firewall-rule.mjs";

export default function isValidFirewallRule(statement) {
  return Boolean(
    statement.table &&
    !statement.committed &&
    statement.chainExists &&
    hasFirewallRuleAction(statement.rule),
  );
}
