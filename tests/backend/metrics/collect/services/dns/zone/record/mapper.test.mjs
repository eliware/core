import { expect, test } from "@jest/globals";
import mapDnsZoneRecord from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/record/mapper.mjs";

test("maps omitted owners and defaults the record class", () => {
  expect(
    mapDnsZoneRecord(["IN", "AAAA", "2001:db8::1"], "  IN AAAA", "host", "example."),
  ).toMatchObject({ currentOwner: "host", record: { name: "host.example.", data: "2001:db8::1" } });
});
