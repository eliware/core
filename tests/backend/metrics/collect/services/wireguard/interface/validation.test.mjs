import { expect, test } from "@jest/globals";
import isValidWireGuardInterfaceRow from "../../../../../../../src/backend/metrics/collect/services/wireguard/interface/validation.mjs";

const key = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";

test("accepts a valid interface row", () => {
  expect(isValidWireGuardInterfaceRow("wg0", [key, key, "51820", "off"])).toBe(true);
});

test.each([
  ["65536", "off"],
  ["51820", "0xGG"],
])("rejects invalid interface port and mark fields", (port, mark) => {
  expect(isValidWireGuardInterfaceRow("wg0", [key, key, port, mark])).toBe(false);
});
