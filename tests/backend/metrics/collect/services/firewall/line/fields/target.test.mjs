import { expect, test } from "@jest/globals";
import parseFirewallTarget from "../../../../../../../../src/backend/metrics/collect/services/firewall/line/fields/target.mjs";

test.each([
  [["-j", "ACCEPT"], { target: "ACCEPT" }],
  [["--jump", "DROP"], { target: "DROP" }],
  [[], { target: undefined }],
])("extracts the target from %j", (args, expected) => {
  expect(parseFirewallTarget(args)).toEqual(expected);
});
