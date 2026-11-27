import { expect, test } from "@jest/globals";
import collectWireGuardEntries from "../../../../../../src/backend/metrics/collect/services/wireguard/collector.mjs";

test("collects interface and peer records from supported dump lines", () => {
  const output = [
    `wg0\t${"A".repeat(43)}=\t${"B".repeat(43)}=\t51820\toff`,
    `wg0\t${"C".repeat(43)}=\t(none)\t192.0.2.1:51820\t10.0.0.2/32\t0\t100\t200\t25`,
    "unsupported line",
  ].join("\n");
  expect(collectWireGuardEntries(output, 1_800_000_000_000)).toMatchObject({
    interfaces: [{ interface: "wg0", listenPort: 51820 }],
    peers: [{ interface: "wg0", endpoint: "192.0.2.1:51820", receivedBytes: 100 }],
  });
});
