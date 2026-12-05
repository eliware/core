import { expect, test } from "@jest/globals";
import parseWireGuardPeerCounter from "../../../../../../../src/backend/metrics/collect/services/wireguard/peer/counter.mjs";

test.each([
  ["0", 0],
  ["9007199254740991", 9007199254740991],
  ["9007199254740992", "9007199254740992"],
  ["18446744073709551615", "18446744073709551615"],
  ["18446744073709551616", null],
  ["-1", null],
  ["1.5", null],
  [null, null],
])("parses WireGuard peer counter %s", (value, expected) => {
  expect(parseWireGuardPeerCounter(value)).toBe(expected);
});
