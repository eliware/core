import { expect, test } from "@jest/globals";
import mapWireGuardInterface from "../../../../../../../src/backend/metrics/collect/services/wireguard/interface/map-entry.mjs";

test("maps a validated interface name and values", () => {
  const values = ["private", "public", "51820", "off"];
  expect(mapWireGuardInterface("wg0", values)).toEqual({
    type: "interface",
    name: "wg0",
    values,
  });
});
