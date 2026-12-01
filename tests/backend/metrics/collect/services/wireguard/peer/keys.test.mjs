import { expect, test } from "@jest/globals";
import areValidWireGuardPeerKeys from "../../../../../../../src/backend/metrics/collect/services/wireguard/peer/keys.mjs";

const key = `${"C".repeat(43)}=`;

test("accepts a public key with a missing preshared key", () => {
  expect(areValidWireGuardPeerKeys([key, "(none)"])).toBe(true);
});

test("accepts two valid peer keys", () => {
  expect(areValidWireGuardPeerKeys([key, key])).toBe(true);
});

test.each([
  ["bad", key],
  [key, "bad"],
])("rejects invalid peer keys", (publicKey, presharedKey) => {
  expect(areValidWireGuardPeerKeys([publicKey, presharedKey])).toBe(false);
});
