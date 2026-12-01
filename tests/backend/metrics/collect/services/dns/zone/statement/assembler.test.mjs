import { expect, test } from "@jest/globals";
import assembleDnsZoneStatements from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/statement/assembler.mjs";

test("assembles continued source lines into one statement", () => {
  expect(
    assembleDnsZoneStatements(
      [
        { line: "@ IN SOA ns.example. (", sourceLine: "@ IN SOA ns.example. (", depth: 1 },
        { line: "1 2 )", sourceLine: "  1 2 )", depth: 0 },
      ],
      0,
    ),
  ).toEqual([{ line: "@ IN SOA ns.example. ( 1 2 )", sourceLine: "@ IN SOA ns.example. (" }]);
});

test("rejects an unfinished statement", () => {
  expect(() =>
    assembleDnsZoneStatements([{ line: "@ IN SOA (", sourceLine: "@ IN SOA (", depth: 1 }], 1),
  ).toThrow("Unbalanced parentheses in DNS zone file.");
});
