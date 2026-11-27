import { expect, test } from "@jest/globals";
import parseFirewallRules from "../../../../../../src/backend/metrics/collect/services/firewall/parser.mjs";

test("parses an empty firewall table", () => {
  expect(parseFirewallRules("*filter\nCOMMIT\n")).toEqual({
    totals: { chains: 0, rules: 0 },
    chains: [],
    rules: [],
  });
});
