import { expect, test } from "@jest/globals";
import readDnsZoneStatements from "../../../../../../../src/backend/metrics/collect/services/dns/zone/statements.mjs";

test("uses the filename origin and returns source lines for statements", () => {
  expect(readDnsZoneStatements("$TTL 3600\nwww IN A 192.0.2.1", "db.zone")).toEqual({
    origin: "db.",
    statements: [
      {
        line: "www IN A 192.0.2.1",
        sourceLine: "www IN A 192.0.2.1",
        origin: "db.",
      },
    ],
  });
});
