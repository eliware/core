import { expect, test } from "@jest/globals";
import mapFirewallRuleFields from "../../../../../../../src/backend/metrics/collect/services/firewall/line/fields.mjs";

test("maps parsed arguments into firewall fields", () => {
  expect(mapFirewallRuleFields(["-p", "tcp", "--in-interface", "wan0", "-j", "ACCEPT"])).toEqual({
    target: "ACCEPT",
    protocol: "tcp",
    source: undefined,
    destination: undefined,
    input: "wan0",
    output: undefined,
  });
});
