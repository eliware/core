import { expect, test } from "@jest/globals";
import summarizeDnsZones from "../../../../../../../src/backend/metrics/collect/services/dns/zone/summary.mjs";

test("summarizes zone and record totals", () => {
  const zones = [
    { name: "one.example.", recordCount: 2, records: [{}, {}] },
    { name: "two.example.", recordCount: 1, records: [{}] },
  ];
  expect(summarizeDnsZones(zones)).toEqual({ zoneCount: 2, recordCount: 3, zones });
});

test("summarizes an empty zone list", () => {
  expect(summarizeDnsZones([])).toEqual({ zoneCount: 0, recordCount: 0, zones: [] });
});
