import { expect, test } from "@jest/globals";
import collectWireGuardEntries from "../../../../../../src/backend/metrics/collect/services/wireguard/collector.mjs";

test("collects interface and peer records from supported dump lines", () => {
  const output = [
    "wg0\tprivate\tpublic\t51820\t0",
    "wg0\tpublic-key\t(none)\t192.0.2.1:51820\t10.0.0.2/32\t100\t200\t0\t25",
    "unsupported line",
  ].join("\n");
  expect(collectWireGuardEntries(output, 1_800_000_000_000)).toMatchObject({
    interfaces: [{ interface: "wg0", listenPort: 51820 }],
    peers: [{ interface: "wg0", endpoint: "192.0.2.1:51820", receivedBytes: 200 }],
  });
});
