import { expect, test } from "@jest/globals";
import isValidWireGuardIdentity from "../../../../../../src/backend/metrics/collect/services/wireguard/identity.mjs";

const key = `${"A".repeat(43)}=`;

test("validates interface names and two keys", () => {
  expect(isValidWireGuardIdentity("wg0", key, key)).toBe(true);
  expect(isValidWireGuardIdentity("bad interface", key, key)).toBe(false);
  expect(isValidWireGuardIdentity("wg0", "bad", key)).toBe(false);
  expect(isValidWireGuardIdentity("wg0", key, "bad")).toBe(false);
});

test("accepts a missing second key only when allowed", () => {
  expect(isValidWireGuardIdentity("wg0", key, "(none)", true)).toBe(true);
  expect(isValidWireGuardIdentity("wg0", key, "(none)")).toBe(false);
});
