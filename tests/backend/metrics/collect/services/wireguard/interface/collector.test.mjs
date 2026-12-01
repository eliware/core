import { expect, test } from "@jest/globals";
import collectWireGuardInterfaces from "../../../../../../../src/backend/metrics/collect/services/wireguard/interface/collector.mjs";

test("collects interface entries and skips peer entries", () => {
  expect(
    collectWireGuardInterfaces([
      { type: "interface", name: "wg0", values: ["private", "public", "51820", "off"] },
      { type: "peer", interfaceName: "wg0", values: [] },
    ]),
  ).toMatchObject([{ interface: "wg0", listenPort: 51820 }]);
  expect(
    collectWireGuardInterfaces([
      { type: "interface", name: "wg0", values: ["private", "public", "51820", "off"] },
    ]),
  ).toHaveLength(1);
  expect(collectWireGuardInterfaces([{ type: "peer", interfaceName: "wg0", values: [] }])).toEqual(
    [],
  );
});
