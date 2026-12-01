import { expect, test } from "@jest/globals";
import parseFirewallInterfaceFields from "../../../../../../../../src/backend/metrics/collect/services/firewall/line/fields/interfaces.mjs";

test("extracts input and output interface fields", () => {
  expect(parseFirewallInterfaceFields(["--in-interface", "lan0", "-o", "wan0"])).toEqual({
    input: "lan0",
    output: "wan0",
  });
});

test("returns undefined for missing interface fields", () => {
  expect(parseFirewallInterfaceFields([])).toEqual({ input: undefined, output: undefined });
});
