import { expect, test } from "@jest/globals";
import readDnsZoneStatementLines from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/statement/lines.mjs";

test("filters blank lines and projects statement fields", () => {
  expect(readDnsZoneStatementLines("@ IN A 192.0.2.1\n\n ; comment")).toEqual([
    {
      line: "@ IN A 192.0.2.1",
      sourceLine: "@ IN A 192.0.2.1",
      parenthesisDelta: 0,
    },
  ]);
});
