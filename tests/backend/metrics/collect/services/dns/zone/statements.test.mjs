import { expect, test } from "@jest/globals";
import readDnsZoneStatements from "../../../../../../../src/backend/metrics/collect/services/dns/zone/statements.mjs";

test("joins continued records, tracks origins, and removes comments", () => {
  expect(
    readDnsZoneStatements(
      "$ORIGIN example.test.\n@ IN SOA ns.example. host.example. (\n  1 2 ); comment\nwww IN A 192.0.2.1 ; edge",
      "db.zone",
    ),
  ).toEqual({
    origin: "example.test.",
    statements: [
      {
        line: "@ IN SOA ns.example. host.example. ( 1 2 )",
        sourceLine: "  1 2 ); comment",
        origin: "example.test.",
      },
      {
        line: "www IN A 192.0.2.1",
        sourceLine: "www IN A 192.0.2.1 ; edge",
        origin: "example.test.",
      },
    ],
  });
});

test("keeps semicolons inside quoted values and ignores directives", () => {
  expect(readDnsZoneStatements('TXT "semi;colon"\n$TTL 300', "example.zone").statements).toEqual([
    { line: 'TXT "semi;colon"', sourceLine: 'TXT "semi;colon"', origin: "example." },
  ]);
});
