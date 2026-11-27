import { expect, test } from "@jest/globals";
import parseFirewallCounter from "../../../../../../../src/backend/metrics/collect/services/firewall/line/counter.mjs";

test("parses packet and byte counters", () => {
  expect(parseFirewallCounter("[12:345]")).toEqual({ packets: 12, bytes: 345 });
});
