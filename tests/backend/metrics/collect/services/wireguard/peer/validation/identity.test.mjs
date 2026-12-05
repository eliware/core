import { expect, test } from "@jest/globals";
import isValidWireGuardPeerIdentity from "../../../../../../../../src/backend/metrics/collect/services/wireguard/peer/validation/identity.mjs";

const key = `${"C".repeat(43)}=`;

test("coordinates interface and peer key validation", () => {
  expect(isValidWireGuardPeerIdentity("wg0", [key, "(none)"])).toBe(true);
  expect(isValidWireGuardPeerIdentity("wg0", [key, key])).toBe(true);
  expect(isValidWireGuardPeerIdentity("wg0", ["bad", key])).toBe(false);
  expect(isValidWireGuardPeerIdentity("wg0", [key, "bad"])).toBe(false);
});
