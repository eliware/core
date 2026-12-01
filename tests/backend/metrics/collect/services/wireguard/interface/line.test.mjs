import { expect, test } from "@jest/globals";
import parseWireGuardInterfaceLine from "../../../../../../../src/backend/metrics/collect/services/wireguard/interface/line.mjs";

const key = `${"A".repeat(43)}=`;

test.each(["51820", "0", "off"])("accepts valid interface listen port %s", (port) => {
  expect(parseWireGuardInterfaceLine("wg0", [key, key, port, "off"])).toMatchObject({
    type: "interface",
    name: "wg0",
  });
});

test.each([
  ["bad name", [key, key, "51820", "off"]],
  ["wg0", ["bad-key", key, "51820", "off"]],
  ["wg0", [key, "bad-key", "51820", "off"]],
  ["wg0", [key, key, "70000", "off"]],
  ["wg0", [key, key, "51820", "bad-mark"]],
])("rejects malformed interface row for name %s", (name, values) => {
  expect(parseWireGuardInterfaceLine(name, values)).toBeNull();
});
