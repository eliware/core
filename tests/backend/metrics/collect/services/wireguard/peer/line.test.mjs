import { expect, test } from "@jest/globals";
import parseWireGuardPeerLine from "../../../../../../../src/backend/metrics/collect/services/wireguard/peer/line.mjs";

const key = `${"C".repeat(43)}=`;
const row = [key, "(none)", "192.0.2.1:51820", "10.0.0.2/32", "0", "100", "200", "25"];

test("accepts IPv4 and IPv6 peer endpoints and address lists", () => {
  expect(parseWireGuardPeerLine("wg0", row)).toMatchObject({ type: "peer", interfaceName: "wg0" });
  expect(
    parseWireGuardPeerLine("wg0", [
      key,
      key,
      "[2001:db8::1]:51820",
      "10.0.0.2/32,fd00::2/128",
      "0",
      "100",
      "200",
      "off",
    ]),
  ).not.toBeNull();
  expect(
    parseWireGuardPeerLine("wg0", [key, "(none)", "(none)", "(none)", "0", "0", "0", "0"]),
  ).not.toBeNull();
});

test.each([
  ["bad name", row],
  ["wg0", ["bad-key", ...row.slice(1)]],
  ["wg0", [key, "bad-key", ...row.slice(2)]],
  ["wg0", [key, "(none)", "bad endpoint", ...row.slice(3)]],
  ["wg0", [key, "(none)", "[not-ipv6]:51820", ...row.slice(3)]],
  ["wg0", [key, "(none)", "(none)", "bad/32", ...row.slice(4)]],
  ["wg0", [key, "(none)", "(none)", "10.0.0.2/99", ...row.slice(4)]],
  ["wg0", [key, "(none)", "(none)", "10.0.0.2", ...row.slice(4)]],
  ["wg0", [key, "(none)", "(none)", "(none)", "bad", ...row.slice(5)]],
  ["wg0", [key, "(none)", "(none)", "(none)", "0", "bad", ...row.slice(6)]],
  ["wg0", [key, "(none)", "(none)", "(none)", "0", "0", "bad", "0"]],
  ["wg0", [key, "(none)", "(none)", "(none)", "0", "0", "0", "bad"]],
])("rejects malformed peer row for name %s", (name, values) => {
  expect(parseWireGuardPeerLine(name, values)).toBeNull();
});
