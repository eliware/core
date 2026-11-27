import { expect, test } from "@jest/globals";
import parseFirewallChain from "../../../../../../../src/backend/metrics/collect/services/firewall/line/chain.mjs";

test("parses a chain declaration with its table and counters", () => {
  expect(parseFirewallChain(":INPUT DROP [4:500]", "filter")).toEqual({
    table: "filter",
    chain: "INPUT",
    policy: "DROP",
    packets: 4,
    bytes: 500,
  });
});

test("ignores lines that do not declare a chain", () => {
  expect(parseFirewallChain("COMMIT", "filter")).toBeNull();
});
