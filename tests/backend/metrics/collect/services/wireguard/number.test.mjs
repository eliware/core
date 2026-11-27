import { expect, test } from "@jest/globals";
import parseWireGuardNumber from "../../../../../../src/backend/metrics/collect/services/wireguard/number.mjs";

test.each([
  ["0", 0],
  ["51820", 51820],
  ["bad", null],
  ["-1", null],
  ["1.5", null],
])("parses WireGuard number %s", (value, expected) => {
  expect(parseWireGuardNumber(value)).toBe(expected);
});
