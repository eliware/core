import { expect, test } from "@jest/globals";
import dispatchWireGuardRow from "../../../../../../src/backend/metrics/collect/services/wireguard/row-dispatch.mjs";

test("dispatches interface and peer rows by field count", () => {
  const key = `${"A".repeat(43)}=`;
  expect(dispatchWireGuardRow("wg0", [key, key, "51820", "off"]).type).toBe("interface");
  expect(
    dispatchWireGuardRow("wg0", [
      key,
      "(none)",
      "192.0.2.1:51820",
      "10.0.0.2/32",
      "0",
      "1",
      "2",
      "25",
    ]).type,
  ).toBe("peer");
});

test("ignores rows with unsupported field counts", () => {
  expect(dispatchWireGuardRow("wg0", ["one"])).toBeNull();
});
