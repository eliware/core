import { expect, test } from "@jest/globals";
import parseFirewallState from "../../../../src/preflight/network/firewall/parser.mjs";

test("returns statements with their final firewall state", () => {
  expect(parseFirewallState("*filter\nCOMMIT\n")).toEqual({
    statements: [
      {
        line: 1,
        table: "",
        committed: false,
        kind: "table",
        name: "filter",
        supported: true,
        duplicate: false,
      },
      { line: 2, table: "filter", committed: false, kind: "commit" },
    ],
    table: "filter",
    committed: true,
    tables: ["filter"],
  });
});
