import { expect, test } from "@jest/globals";
import tokenizeFirewallRule from "../../../../src/preflight/network/firewall-rule/tokens.mjs";

test("keeps quoted firewall values together", () => {
  expect(tokenizeFirewallRule('-m comment --comment "Allow LAN traffic" -j ACCEPT')).toEqual([
    "-m",
    "comment",
    "--comment",
    '"Allow LAN traffic"',
    "-j",
    "ACCEPT",
  ]);
});

test("keeps escaped quote characters inside a quoted value", () => {
  expect(tokenizeFirewallRule(String.raw`--comment "Allow \"trusted\" traffic" -j ACCEPT`)).toEqual(
    ["--comment", String.raw`"Allow \"trusted\" traffic"`, "-j", "ACCEPT"],
  );
});
