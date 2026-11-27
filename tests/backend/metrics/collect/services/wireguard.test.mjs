import { expect, jest, test } from "@jest/globals";
import parseWireGuardDump from "../../../../../src/backend/metrics/collect/services/wireguard/parser.mjs";
import collectServiceMetric from "../../../../../src/backend/metrics/collect/services.mjs";

test("parses WireGuard interfaces and peers without exposing secret keys", () => {
  const privateKey = `${"A".repeat(43)}=`;
  const interfacePublicKey = `${"B".repeat(43)}=`;
  const peerPublicKey = `${"C".repeat(43)}=`;
  const presharedKey = `${"D".repeat(43)}=`;
  const result = parseWireGuardDump(
    [
      `wg0\t${privateKey}\t${interfacePublicKey}\t51820\toff`,
      `wg0\t${peerPublicKey}\t${presharedKey}\t198.51.100.2:51820\t10.0.0.2/32,fd00::2/128\t60\t1024\t2048\t25`,
      `wg1\t${privateKey}\t${interfacePublicKey}\t0\toff`,
      "malformed\tline",
    ].join("\n"),
    () => new Date("2026-11-26T12:01:00.000Z"),
  );
  expect(result).toEqual({
    totals: { interfaces: 2, peers: 1 },
    interfaces: [
      { interface: "wg0", listenPort: 51820 },
      { interface: "wg1", listenPort: 0 },
    ],
    peers: [
      {
        interface: "wg0",
        publicKey: peerPublicKey,
        endpoint: "198.51.100.2:51820",
        allowedIPs: ["10.0.0.2/32", "fd00::2/128"],
        lastHandshakeAt: "2026-11-26T12:00:00.000Z",
        receivedBytes: 1024,
        sentBytes: 2048,
        keepaliveSeconds: 25,
      },
    ],
  });
  expect(JSON.stringify(result)).not.toContain(privateKey);
  expect(JSON.stringify(result)).not.toContain(presharedKey);
});

test("collects WireGuard peer status through the command adapter", async () => {
  const run = jest.fn().mockResolvedValue({
    stdout: `wg0\t${"A".repeat(43)}=\t${"B".repeat(43)}=\t51820\toff\nwg0\t${"C".repeat(43)}=\t(none)\t(none)\t(none)\t0\t0\t0\t0\n`,
  });
  const result = await collectServiceMetric(
    { type: "wireguard-peers" },
    { run, now: () => new Date("2026-11-26T12:01:00.000Z") },
  );
  expect(result.totals).toEqual({ interfaces: 1, peers: 1 });
  expect(run).toHaveBeenCalledWith("wg", ["show", "all", "dump"], { timeout: 10_000 });
});

test("handles missing WireGuard handshake and peer endpoint values", () => {
  const result = parseWireGuardDump(
    `wg0\t${"C".repeat(43)}=\t(none)\t(none)\t(none)\t0\t0\t0\t0\n`,
  );
  expect(result.peers[0]).toMatchObject({
    endpoint: null,
    allowedIPs: [],
    lastHandshakeAt: null,
    receivedBytes: 0,
    keepaliveSeconds: 0,
  });
});
