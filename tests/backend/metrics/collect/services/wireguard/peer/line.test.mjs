import { expect, test } from "@jest/globals";
import parseWireGuardPeerLine from "../../../../../../../src/backend/metrics/collect/services/wireguard/peer/line.mjs";

const key = `${"C".repeat(43)}=`;
const row = [key, key, "192.0.2.1:51820", "10.0.0.2/32", "0", "100", "200", "25"];

test("maps a valid peer row to its interface", () => {
  expect(
    parseWireGuardPeerLine("wg0", [
      key,
      key,
      "192.0.2.1:51820",
      "10.0.0.2/32",
      "0",
      "100",
      "200",
      "25",
    ]),
  ).toEqual({ type: "peer", interfaceName: "wg0", values: row });
});

test("returns no mapping when row validation fails", () => {
  expect(
    parseWireGuardPeerLine("wg0", [key, "(none)", "bad endpoint", ...row.slice(3)]),
  ).toBeNull();
});
