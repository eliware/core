import { expect, test } from "@jest/globals";
import mapDnsZoneFiles from "../../../../../../../src/backend/metrics/collect/services/dns/zone/zones.mjs";

test("maps file contents into zone records", () => {
  expect(
    mapDnsZoneFiles([{ fileName: "example.zone", content: "@ IN A 192.0.2.1\n" }]),
  ).toMatchObject([
    {
      name: "example.",
      file: "example.zone",
      recordCount: 1,
      records: [{ name: "example.", type: "A" }],
    },
  ]);
});
