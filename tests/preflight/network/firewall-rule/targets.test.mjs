import { expect, test } from "@jest/globals";
import hasValidFirewallRuleTarget from "../../../../src/preflight/network/firewall-rule/targets.mjs";
import tokenizeFirewallRule from "../../../../src/preflight/network/firewall-rule/tokens.mjs";

test.each([
  ["-j ACCEPT", true],
  ["-j UNKNOWN", false],
  ["-j ACCEPT -j DROP", false],
  ["-i lo", false],
  ["-j", false],
])("validates firewall targets in %s", (rule, valid) => {
  expect(hasValidFirewallRuleTarget(tokenizeFirewallRule(rule))).toBe(valid);
});
