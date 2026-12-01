import { expect, test } from "@jest/globals";
import collectWireGuardPeers from "../../../../../../src/backend/metrics/collect/services/wireguard/peer-collector.mjs";

test("collects peer entries and skips interface entries", () => {
  const peer = {
    type: "peer",
    interfaceName: "wg0",
    values: ["public", "secret", "192.0.2.1:51820", "10.0.0.2/32", "60", "100", "200", "25"],
  };
  expect(
    collectWireGuardPeers(
      [{ type: "interface", name: "wg0", values: [] }, peer],
      1_800_000_000_000,
    ),
  ).toMatchObject([{ interface: "wg0", endpoint: "192.0.2.1:51820", receivedBytes: 100 }]);
  expect(collectWireGuardPeers([{ type: "interface", name: "wg0", values: [] }], 0)).toEqual([]);
});
