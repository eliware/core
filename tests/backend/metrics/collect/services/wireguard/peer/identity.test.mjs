import { expect, test } from "@jest/globals";
import isValidWireGuardPeerIdentity from "../../../../../../../src/backend/metrics/collect/services/wireguard/peer/identity.mjs";

const key = `${"C".repeat(43)}=`;

test("validates peer interface and key fields", () => {
  expect(isValidWireGuardPeerIdentity("wg0", [key, "(none)"])).toBe(true);
  expect(isValidWireGuardPeerIdentity("bad interface", [key, key])).toBe(false);
  expect(isValidWireGuardPeerIdentity("wg0", ["bad", key])).toBe(false);
  expect(isValidWireGuardPeerIdentity("wg0", [key, "bad"])).toBe(false);
});
