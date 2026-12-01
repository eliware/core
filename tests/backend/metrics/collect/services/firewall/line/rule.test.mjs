import { expect, test } from "@jest/globals";
import parseFirewallRule from "../../../../../../../src/backend/metrics/collect/services/firewall/line/rule.mjs";

test("parses a firewall rule with counters and fields", () => {
  expect(parseFirewallRule("[3:40] -A INPUT -j ACCEPT", "filter")).toEqual({
    table: "filter",
    chain: "INPUT",
    packets: 3,
    bytes: 40,
    target: "ACCEPT",
    protocol: undefined,
    source: undefined,
    destination: undefined,
    input: undefined,
    output: undefined,
  });
});

test("ignores lines that do not declare a rule", () => {
  expect(parseFirewallRule("COMMIT", "filter")).toBeNull();
});
