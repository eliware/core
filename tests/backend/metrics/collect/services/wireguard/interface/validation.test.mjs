import { expect, test } from "@jest/globals";
import isValidWireGuardInterfaceRow from "../../../../../../../src/backend/metrics/collect/services/wireguard/interface/validation.mjs";

const key = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";

test("accepts a valid interface row", () => {
  expect(isValidWireGuardInterfaceRow("wg0", [key, key, "51820", "off"])).toBe(true);
});

test.each([
  ["wg0", [key, key, "65536", "off"]],
  ["wg0", [key, key, "51820", "0xGG"]],
])("rejects an invalid interface row", (name, values) => {
  expect(isValidWireGuardInterfaceRow(name, values)).toBe(false);
});
