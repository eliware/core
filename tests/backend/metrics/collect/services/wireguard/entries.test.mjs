import { expect, test } from "@jest/globals";
import collectWireGuardEntries from "../../../../../../src/backend/metrics/collect/services/wireguard/entries.mjs";

test("keeps valid dump entries and filters unsupported lines", () => {
  const key = `${"A".repeat(43)}=`;
  expect(
    collectWireGuardEntries([
      `wg0\t${key}\t${key}\t51820\toff`,
      `wg0\t${key}\t(none)\t192.0.2.1:51820\t10.0.0.2/32\t0\t100\t200\t25`,
      "malformed row",
    ]).map(({ type }) => type),
  ).toEqual(["interface", "peer"]);
});

test("returns no entries for an empty line list", () => {
  expect(collectWireGuardEntries([])).toEqual([]);
});
