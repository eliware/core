import { expect, test } from "@jest/globals";
import isValidWireGuardPeerRow from "../../../../../../../../src/backend/metrics/collect/services/wireguard/peer/validation/row.mjs";

const key = `${"C".repeat(43)}=`;
const row = [key, "(none)", "192.0.2.1:51820", "10.0.0.2/32", "0", "100", "200", "25"];

test("accepts a row when all peer validators pass", () => {
  expect(isValidWireGuardPeerRow("wg0", row)).toBe(true);
});

test.each([
  ["bad interface", row],
  ["wg0", [key, "(none)", "bad endpoint", ...row.slice(3)]],
  ["wg0", [key, "(none)", "(none)", "bad/32", ...row.slice(4)]],
  ["wg0", [key, "(none)", "(none)", "(none)", "0", "0", "0", "bad"]],
])("rejects a row when a peer validator fails", (name, values) => {
  expect(isValidWireGuardPeerRow(name, values)).toBe(false);
});
