import { expect, test } from "@jest/globals";
import mapDnsZoneFile from "../../../../../../../src/backend/metrics/collect/services/dns/zone/file-records.mjs";

test("maps a zone file to its parsed records", () => {
  expect(
    mapDnsZoneFile({
      fileName: "example.zone",
      content: "$ORIGIN example.test.\n@ IN A 192.0.2.1\n",
    }),
  ).toEqual({
    name: "example.test.",
    file: "example.zone",
    recordCount: 1,
    records: [{ name: "example.test.", ttl: null, class: "IN", type: "A", data: "192.0.2.1" }],
  });
});
