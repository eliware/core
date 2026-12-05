import { expect, test } from "@jest/globals";
import parseDnsZoneRecordMetadataFields from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/record/metadata-fields.mjs";

test("parses the record metadata fields", () => {
  expect(
    parseDnsZoneRecordMetadataFields(["www", "300", "CH", "A", "192.0.2.1"], "www 300 CH A"),
  ).toEqual({
    omittedOwner: false,
    typeIndex: 3,
    type: "A",
    ttl: "300",
    class: "CH",
    data: "192.0.2.1",
  });
});
