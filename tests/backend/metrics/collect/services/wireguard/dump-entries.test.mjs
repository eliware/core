import { expect, test } from "@jest/globals";
import collectWireGuardDumpEntries from "../../../../../../src/backend/metrics/collect/services/wireguard/dump-entries.mjs";

test("splits dump lines and filters unsupported entries", () => {
  const key = `${"A".repeat(43)}=`;
  expect(
    collectWireGuardDumpEntries(
      [
        `wg0\t${key}\t${key}\t51820\toff`,
        `wg0\t${key}\t(none)\t192.0.2.1:51820\t10.0.0.2/32\t0\t100\t200\t25`,
        "malformed row",
      ].join("\r\n"),
    ).map(({ type }) => type),
  ).toEqual(["interface", "peer"]);
});

test("returns no entries for an empty dump", () => {
  expect(collectWireGuardDumpEntries("")).toEqual([]);
});
