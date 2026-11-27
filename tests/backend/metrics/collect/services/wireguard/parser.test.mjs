import { expect, test } from "@jest/globals";
import parseWireGuardDump from "../../../../../../src/backend/metrics/collect/services/wireguard/parser.mjs";

test("parses an empty WireGuard snapshot", () => {
  expect(parseWireGuardDump("", () => new Date("2026-11-26T12:01:00.000Z"))).toEqual({
    totals: { interfaces: 0, peers: 0 },
    interfaces: [],
    peers: [],
  });
});

test("omits private and preshared keys from parsed results", () => {
  const privateKey = `${"A".repeat(43)}=`;
  const interfacePublicKey = `${"B".repeat(43)}=`;
  const peerPublicKey = `${"C".repeat(43)}=`;
  const presharedKey = `${"D".repeat(43)}=`;
  const result = parseWireGuardDump(
    [
      `wg0\t${privateKey}\t${interfacePublicKey}\t51820\toff`,
      `wg0\t${peerPublicKey}\t${presharedKey}\t198.51.100.2:51820\t10.0.0.2/32\t60\t1024\t2048\t25`,
    ].join("\n"),
    () => new Date("2026-11-26T12:01:00.000Z"),
  );

  expect(JSON.stringify(result)).not.toContain(privateKey);
  expect(JSON.stringify(result)).not.toContain(presharedKey);
});
