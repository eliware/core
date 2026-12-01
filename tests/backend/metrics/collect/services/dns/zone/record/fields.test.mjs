import { expect, test } from "@jest/globals";
import readDnsZoneRecordFields from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/record/fields.mjs";

test("extracts record data after its metadata", () => {
  expect(readDnsZoneRecordFields(["@", "300", "CH", "A", "192.0.2.1"], "@ 300 CH A")).toEqual({
    omittedOwner: false,
    typeIndex: 3,
    type: "A",
    ttl: "300",
    class: "CH",
    data: "192.0.2.1",
  });
});
