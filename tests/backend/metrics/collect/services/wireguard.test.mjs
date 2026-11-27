import { expect, test } from "@jest/globals";
import parseWireGuardDump from "../../../../../src/backend/metrics/collect/services/wireguard.mjs";

test("parses WireGuard interfaces and peers without exposing secret keys", () => {
  const result = parseWireGuardDump(
    [
      "wg0\tprivate-key-secret\tinterface-public\t51820\toff",
      "wg0\tpeer-public\tpreshared-key-secret\t198.51.100.2:51820\t10.0.0.2/32,fd00::2/128\t60\t1024\t2048\t25",
      "wg1\tprivate-key-secret\tinterface-public\tunknown\toff",
      "malformed\tline",
    ].join("\n"),
    () => new Date("2026-11-26T12:01:00.000Z"),
  );
  expect(result).toEqual({
    totals: { interfaces: 2, peers: 1 },
    interfaces: [
      { interface: "wg0", listenPort: 51820 },
      { interface: "wg1", listenPort: null },
    ],
    peers: [
      {
        interface: "wg0",
        publicKey: "peer-public",
        endpoint: "198.51.100.2:51820",
        allowedIPs: ["10.0.0.2/32", "fd00::2/128"],
        lastHandshakeAt: "2026-11-26T12:00:00.000Z",
        receivedBytes: 1024,
        sentBytes: 2048,
        keepaliveSeconds: 25,
      },
    ],
  });
  expect(JSON.stringify(result)).not.toContain("secret");
});

test("handles missing WireGuard handshake and peer endpoint values", () => {
  const result = parseWireGuardDump("wg0\tpeer-public\tsecret\t(none)\t(none)\t0\tinvalid\t0\t0\n");
  expect(result.peers[0]).toMatchObject({
    endpoint: null,
    allowedIPs: [],
    lastHandshakeAt: null,
    receivedBytes: null,
    keepaliveSeconds: 0,
  });
});
