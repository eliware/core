import { expect, test } from "@jest/globals";
import collectDnsZoneStatements from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/statement/records.mjs";

test("assembles continued statements and keeps their first source line", () => {
  expect(
    collectDnsZoneStatements(
      "@ IN SOA ns.example. host.example. (\n  1 2 ) ; closing values\n\nwww IN A 192.0.2.1",
    ),
  ).toEqual([
    {
      line: "@ IN SOA ns.example. host.example. ( 1 2 )",
      sourceLine: "@ IN SOA ns.example. host.example. (",
    },
    { line: "www IN A 192.0.2.1", sourceLine: "www IN A 192.0.2.1" },
  ]);
});

test("rejects an unfinished parenthesized statement", () => {
  expect(() => collectDnsZoneStatements("@ IN SOA ns.example. host.example. (\n  1 2")).toThrow(
    "Unbalanced parentheses in DNS zone file.",
  );
});
