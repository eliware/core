import { expect, test } from "@jest/globals";
import parseFirewallTableLine from "../../../../../../../src/backend/metrics/collect/services/firewall/line/parser.mjs";

test("dispatches table declarations, chains, and rules", () => {
  expect(parseFirewallTableLine("*nat", "filter")).toEqual({ table: "nat" });
  expect(parseFirewallTableLine(":INPUT DROP [2:30]", "filter")).toEqual({
    table: "filter",
    chain: { table: "filter", chain: "INPUT", policy: "DROP", packets: 2, bytes: 30 },
  });
  expect(parseFirewallTableLine("[3:40] -A INPUT -j ACCEPT", "filter")).toMatchObject({
    table: "filter",
    rule: { table: "filter", chain: "INPUT", packets: 3, bytes: 40, target: "ACCEPT" },
  });
  expect(parseFirewallTableLine("COMMIT", "filter")).toEqual({ table: "filter" });
});

test("keeps non-table lines in the current table", () => {
  expect(parseFirewallTableLine("COMMIT", "filter")).toEqual({ table: "filter" });
});
