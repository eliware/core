import { expect, test } from "@jest/globals";
import isValidWireGuardInterfaceName from "../../../../../../../src/backend/metrics/collect/services/wireguard/interface/name.mjs";

test.each(["wg0", "wg_test", "wg-test", "wg.test"])("accepts valid interface name %s", (name) =>
  expect(isValidWireGuardInterfaceName(name)).toBe(true),
);

test.each(["", "bad interface", "a".repeat(16)])("rejects invalid interface name %s", (name) => {
  expect(isValidWireGuardInterfaceName(name)).toBe(false);
});
