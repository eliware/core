import { expect, test } from "@jest/globals";
import parseWireGuardInterface from "../../../../../../../src/backend/metrics/collect/services/wireguard/interface/parser.mjs";

test("parses an interface listen port", () => {
  expect(parseWireGuardInterface("wg0", ["private", "public", "51820", "off"])).toEqual({
    interface: "wg0",
    listenPort: 51820,
  });
});

test("marks an invalid interface port as unavailable", () => {
  expect(parseWireGuardInterface("wg0", ["private", "public", "unknown", "off"]).listenPort).toBe(
    null,
  );
});
