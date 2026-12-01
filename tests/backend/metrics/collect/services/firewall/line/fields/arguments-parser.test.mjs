import { expect, test } from "@jest/globals";
import parseFirewallArguments from "../../../../../../../../src/backend/metrics/collect/services/firewall/line/fields/arguments-parser.mjs";

test("parses quoted and whitespace-separated rule arguments", () => {
  expect(parseFirewallArguments('-i "wan side" -j ACCEPT')).toEqual([
    "-i",
    "wan side",
    "-j",
    "ACCEPT",
  ]);
});

test("returns no arguments for an empty rule", () => {
  expect(parseFirewallArguments("")).toEqual([]);
});
