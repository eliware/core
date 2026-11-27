import { expect, test } from "@jest/globals";
import readDnsZoneStatements from "../../../../../../../src/backend/metrics/collect/services/dns/zone/statements.mjs";

test("joins continued records and tracks origins", () => {
  expect(
    readDnsZoneStatements(
      "$ORIGIN example.test.\n@ IN SOA ns.example. host.example. (\n  1 2 )\nwww IN A 192.0.2.1",
      "db.zone",
    ),
  ).toEqual({
    origin: "example.test.",
    statements: [
      {
        line: "@ IN SOA ns.example. host.example. ( 1 2 )",
        sourceLine: "  1 2 )",
        origin: "example.test.",
      },
      {
        line: "www IN A 192.0.2.1",
        sourceLine: "www IN A 192.0.2.1",
        origin: "example.test.",
      },
    ],
  });
});
