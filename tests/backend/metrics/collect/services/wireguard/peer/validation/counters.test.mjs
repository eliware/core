import { expect, test } from "@jest/globals";
import areValidWireGuardPeerCounters from "../../../../../../../../src/backend/metrics/collect/services/wireguard/peer/validation/counters.mjs";

test.each([
  [["0", "1", "2", "off"], true],
  [["0", "1", "2", "25"], true],
  [["0", "18446744073709551615", "9007199254740992", "25"], true],
  [["bad", "1", "2", "25"], false],
  [["0", "bad", "2", "25"], false],
  [["0", "1", "bad", "25"], false],
  [["0", "18446744073709551616", "2", "25"], false],
  [["0", "1", "2", "bad"], false],
])("validates peer counters %j", (values, valid) => {
  expect(areValidWireGuardPeerCounters(["", "", "", "", ...values])).toBe(valid);
});
