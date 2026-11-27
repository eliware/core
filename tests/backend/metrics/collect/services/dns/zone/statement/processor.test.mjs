import { expect, test } from "@jest/globals";
import processDnsZoneStatements from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/statement/processor.mjs";

test("updates origins and keeps only parsed statements", () => {
  expect(
    processDnsZoneStatements(
      [
        { line: "$ORIGIN first.test.", sourceLine: "$ORIGIN first.test." },
        { line: "www IN A 192.0.2.1", sourceLine: "www IN A 192.0.2.1" },
        { line: "$ORIGIN second.test.", sourceLine: "$ORIGIN second.test." },
      ],
      "default.test.",
    ),
  ).toEqual({
    origin: "second.test.",
    statements: [
      {
        line: "www IN A 192.0.2.1",
        sourceLine: "www IN A 192.0.2.1",
        origin: "first.test.",
      },
    ],
  });
});
