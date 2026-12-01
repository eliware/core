import { expect, test } from "@jest/globals";
import isValidFirewallRule from "../../../../src/preflight/network/firewall/rule-validation.mjs";

const rule = { table: "filter", committed: false, chainExists: true, rule: "-j ACCEPT" };

test("accepts a rule with a known chain and target", () => {
  expect(isValidFirewallRule(rule)).toBe(true);
});

test.each([
  [{ ...rule, table: null }],
  [{ ...rule, committed: true }],
  [{ ...rule, chainExists: false }],
  [{ ...rule, rule: "-i lo" }],
])("rejects a rule outside valid table state: %j", (statement) => {
  expect(isValidFirewallRule(statement)).toBe(false);
});
