import { expect, test } from "@jest/globals";
import readDnsZoneStatements from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/statement/reader.mjs";

test("reads cleaned lines and tracks parentheses", () => {
  expect(
    readDnsZoneStatements("\uFEFF@ IN SOA ns.example. host.example. (\n  1 2 ) ; closing values\n"),
  ).toEqual({
    lines: [
      {
        line: "@ IN SOA ns.example. host.example. (",
        sourceLine: "@ IN SOA ns.example. host.example. (",
        depth: 1,
      },
      { line: "1 2 )", sourceLine: "  1 2 ) ; closing values", depth: 0 },
    ],
    depth: 0,
  });
});

test("returns a nonzero depth for an unfinished parenthesized record", () => {
  expect(readDnsZoneStatements("@ IN SOA ns.example. host.example. (\n  1 2").depth).toBe(1);
});
