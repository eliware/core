import { expect, test } from "@jest/globals";
import createFirewallStatements from "../../../../src/preflight/network/firewall/statements.mjs";

test("constructs table, chain, rule, and commit statements", () => {
  expect(
    createFirewallStatements("*filter\n:INPUT DROP [0:0]\n-A INPUT -j ACCEPT\nCOMMIT\n"),
  ).toMatchObject({
    table: "filter",
    committed: true,
    tables: ["filter"],
    statements: [
      { kind: "table", name: "filter" },
      { kind: "chain", chain: "INPUT", valid: true },
      { kind: "rule", chain: "INPUT", chainExists: true },
      { kind: "commit" },
    ],
  });
});

test("captures malformed rule lines with an empty body", () => {
  expect(createFirewallStatements("-A x").statements[0]).toMatchObject({
    kind: "rule",
    rule: "",
    chainExists: false,
  });
});
