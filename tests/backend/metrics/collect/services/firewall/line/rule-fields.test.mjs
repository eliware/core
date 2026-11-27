import { expect, test } from "@jest/globals";
import parseFirewallRuleFields from "../../../../../../../src/backend/metrics/collect/services/firewall/line/rule-fields.mjs";

test("extracts supported firewall fields and preserves quoted values", () => {
  expect(
    parseFirewallRuleFields(
      '-p tcp --source 192.0.2.1 --destination 192.0.2.2 --in-interface "wan side" -j ACCEPT',
    ),
  ).toEqual({
    target: "ACCEPT",
    protocol: "tcp",
    source: "192.0.2.1",
    destination: "192.0.2.2",
    input: "wan side",
    output: undefined,
  });
});

test("returns undefined for absent firewall fields", () => {
  expect(parseFirewallRuleFields("")).toEqual({
    target: undefined,
    protocol: undefined,
    source: undefined,
    destination: undefined,
    input: undefined,
    output: undefined,
  });
});
