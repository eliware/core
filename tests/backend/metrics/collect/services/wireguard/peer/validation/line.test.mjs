import { expect, test } from "@jest/globals";
import isValidWireGuardPeerLine from "../../../../../../../../src/backend/metrics/collect/services/wireguard/peer/validation/line.mjs";

const key = `${"C".repeat(43)}=`;
const row = [key, "(none)", "192.0.2.1:51820", "10.0.0.2/32", "0", "100", "200", "25"];

test("validates peer line values", () => {
  expect(isValidWireGuardPeerLine("wg0", row)).toBe(true);
  expect(isValidWireGuardPeerLine("wg0", [key, "(none)", "bad", ...row.slice(3)])).toBe(false);
});
