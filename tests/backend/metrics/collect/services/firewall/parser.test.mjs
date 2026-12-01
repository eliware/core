import { expect, test } from "@jest/globals";
import parseFirewallRules from "../../../../../../src/backend/metrics/collect/services/firewall/parser.mjs";

test("parses an empty firewall table", () => {
  expect(parseFirewallRules("*filter\nCOMMIT\n")).toEqual({
    totals: { chains: 0, rules: 0 },
    chains: [],
    rules: [],
  });
});

test("parses table, chain, and rule details from complete output", () => {
  expect(
    parseFirewallRules("*filter\n:INPUT DROP [4:500]\n[2:200] -A INPUT -j ACCEPT\nCOMMIT\n"),
  ).toMatchObject({
    totals: { chains: 1, rules: 1 },
    chains: [{ table: "filter", chain: "INPUT" }],
    rules: [{ table: "filter", chain: "INPUT", target: "ACCEPT" }],
  });
});
