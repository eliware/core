import { expect, test } from "@jest/globals";
import parseFirewallState from "../../../../src/preflight/network/firewall/parser.mjs";

test("tracks table, commit, chain, and rule state", () => {
  expect(
    parseFirewallState("*filter\n:INPUT DROP [0:0]\n-A INPUT -j ACCEPT\nCOMMIT\n"),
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

test("captures malformed rule lines with an empty rule body", () => {
  expect(parseFirewallState("-A x").statements[0]).toMatchObject({
    kind: "rule",
    rule: "",
    chainExists: false,
  });
});
