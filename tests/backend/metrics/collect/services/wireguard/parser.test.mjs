import { expect, test } from "@jest/globals";
import parseWireGuardDump from "../../../../../../src/backend/metrics/collect/services/wireguard/parser.mjs";

test("parses an empty WireGuard snapshot", () => {
  expect(parseWireGuardDump("", () => new Date("2026-11-26T12:01:00.000Z"))).toEqual({
    totals: { interfaces: 0, peers: 0 },
    interfaces: [],
    peers: [],
  });
});
