import { expect, test } from "@jest/globals";
import parseWireGuardPeer from "../../../../../../../src/backend/metrics/collect/services/wireguard/peer/mapper.mjs";

test("parses peer addresses, handshake time, and traffic counters", () => {
  expect(
    parseWireGuardPeer(
      "public",
      [
        "public",
        "secret",
        "198.51.100.2:51820",
        "10.0.0.2/32,fd00::2/128",
        String(Date.parse("2026-11-26T12:00:00.000Z") / 1000),
        "1024",
        "2048",
        "25",
      ],
      Date.parse("2026-11-26T12:01:00.000Z"),
    ),
  ).toEqual({
    interface: "public",
    publicKey: "public",
    endpoint: "198.51.100.2:51820",
    allowedIPs: ["10.0.0.2/32", "fd00::2/128"],
    lastHandshakeAt: "2026-11-26T12:00:00.000Z",
    receivedBytes: 1024,
    sentBytes: 2048,
    keepaliveSeconds: 25,
  });
});

test("handles missing peer endpoints and invalid counters", () => {
  expect(
    parseWireGuardPeer("wg0", ["key", "secret", "(none)", "(none)", "0", "bad", "0", "0"], 0),
  ).toMatchObject({ endpoint: null, allowedIPs: [], lastHandshakeAt: null, receivedBytes: null });
});

test("preserves large traffic counters exactly", () => {
  expect(
    parseWireGuardPeer(
      "wg0",
      ["key", "secret", "(none)", "(none)", "0", "9007199254740992", "18446744073709551615", "off"],
      0,
    ),
  ).toMatchObject({
    receivedBytes: "9007199254740992",
    sentBytes: "18446744073709551615",
  });
});
