import { expect, test } from "@jest/globals";
import parseFirewallEntryLine from "../../../../../../../src/backend/metrics/collect/services/firewall/line/entry.mjs";

test("parses chain and rule entries", () => {
  expect(parseFirewallEntryLine(":INPUT DROP [4:500]", "filter")).toMatchObject({
    chain: { table: "filter", chain: "INPUT", policy: "DROP" },
  });
  expect(parseFirewallEntryLine("[3:40] -A INPUT -j ACCEPT", "filter")).toMatchObject({
    rule: { table: "filter", chain: "INPUT", target: "ACCEPT" },
  });
  expect(parseFirewallEntryLine("COMMIT", "filter")).toBeNull();
});
