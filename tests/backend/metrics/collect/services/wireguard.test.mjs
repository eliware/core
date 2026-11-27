import { expect, jest, test } from "@jest/globals";
import parseWireGuardDump from "../../../../../src/backend/metrics/collect/services/wireguard/parser.mjs";
import collectServiceMetric from "../../../../../src/backend/metrics/collect/services.mjs";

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
