import { expect, test } from "@jest/globals";
import isValidWireGuardListenPort from "../../../../../../../src/backend/metrics/collect/services/wireguard/interface/listen-port.mjs";

test.each([
  ["off", true],
  ["0", true],
  ["51820", true],
  ["65536", false],
  ["1.5", false],
])("validates WireGuard listen port %s", (value, expected) => {
  expect(isValidWireGuardListenPort(value)).toBe(expected);
});
