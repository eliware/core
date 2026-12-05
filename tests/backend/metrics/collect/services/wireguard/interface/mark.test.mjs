import { expect, test } from "@jest/globals";
import isValidWireGuardMark from "../../../../../../../src/backend/metrics/collect/services/wireguard/interface/mark.mjs";

test.each([
  ["off", true],
  ["0x1", true],
  ["0xGG", false],
  ["bad-mark", false],
])("validates WireGuard mark %s", (value, expected) => {
  expect(isValidWireGuardMark(value)).toBe(expected);
});
