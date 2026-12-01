import { expect, test } from "@jest/globals";
import parseFirewallNetworkFields from "../../../../../../../../src/backend/metrics/collect/services/firewall/line/fields/network.mjs";

test("extracts protocol and address fields", () => {
  expect(
    parseFirewallNetworkFields(["--protocol", "tcp", "--source", "10.0.0.1", "-d", "10.0.0.2"]),
  ).toEqual({
    protocol: "tcp",
    source: "10.0.0.1",
    destination: "10.0.0.2",
  });
});

test("returns undefined for missing network fields", () => {
  expect(parseFirewallNetworkFields([])).toEqual({
    protocol: undefined,
    source: undefined,
    destination: undefined,
  });
});
