import { expect, test } from "@jest/globals";
import hasValidFirewallRuleOptions from "../../../../src/preflight/network/firewall-rule/options.mjs";
import tokenizeFirewallRule from "../../../../src/preflight/network/firewall-rule/tokens.mjs";

test.each([
  ['-m comment --comment "Allow local traffic" -j ACCEPT', true],
  ["! -s 10.0.0.0/8 -f -j ACCEPT", true],
  ["--tcp-flags SYN,ACK SYN -j ACCEPT", true],
  ["--match-set blocked src -j DROP", true],
  ["--bogus value -j ACCEPT", false],
  ["! --bogus -j ACCEPT", false],
  ["! -s -j ACCEPT", false],
  ["-i -j ACCEPT", false],
  ["-i lo --tcp-flags SYN -j ACCEPT", false],
  ["-i lo", true],
])("validates firewall options in %s", (rule, valid) => {
  expect(hasValidFirewallRuleOptions(tokenizeFirewallRule(rule))).toBe(valid);
});
