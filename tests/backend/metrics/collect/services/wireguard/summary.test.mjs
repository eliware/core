import { expect, test } from "@jest/globals";
import summarizeWireGuardCollections from "../../../../../../src/backend/metrics/collect/services/wireguard/summary.mjs";

test("counts and returns collected interfaces and peers", () => {
  const interfaces = [{ name: "wg0" }];
  const peers = [{ publicKey: "key" }];
  expect(summarizeWireGuardCollections(interfaces, peers)).toEqual({
    totals: { interfaces: 1, peers: 1 },
    interfaces,
    peers,
  });
});

test("returns zero totals for empty collections", () => {
  expect(summarizeWireGuardCollections([], [])).toEqual({
    totals: { interfaces: 0, peers: 0 },
    interfaces: [],
    peers: [],
  });
});
