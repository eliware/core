import { expect, test } from "@jest/globals";
import readDnsZoneStatements from "../../../../../../../src/backend/metrics/collect/services/dns/zone/statements.mjs";

test("tracks zone origins and excludes origin directives", () => {
  expect(readDnsZoneStatements("$ORIGIN example.test.\nwww IN A 192.0.2.1", "db.zone")).toEqual({
    origin: "example.test.",
    statements: [
      {
        line: "www IN A 192.0.2.1",
        sourceLine: "www IN A 192.0.2.1",
        origin: "example.test.",
      },
    ],
  });
});
