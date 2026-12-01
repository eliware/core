import { expect, test } from "@jest/globals";
import parseWireGuardDumpEntries from "../../../../../../src/backend/metrics/collect/services/wireguard/dump.mjs";

test("splits dump lines and preserves unsupported rows", () => {
  expect(parseWireGuardDumpEntries("interface row\r\npeer row\n")).toEqual([
    "interface row",
    "peer row",
    "",
  ]);
});

test("returns one empty line for an empty dump", () => {
  expect(parseWireGuardDumpEntries("")).toEqual([""]);
});
