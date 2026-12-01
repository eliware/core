import { expect, test } from "@jest/globals";
import readFirewallFieldValue from "../../../../../../../../src/backend/metrics/collect/services/firewall/line/fields/lookup.mjs";

test("reads a matching firewall option value", () => {
  expect(readFirewallFieldValue(["-p", "tcp"], ["-p", "--protocol"])).toBe("tcp");
});

test("returns undefined when an option is absent", () => {
  expect(readFirewallFieldValue([], ["-p", "--protocol"])).toBeUndefined();
});
