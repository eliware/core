import { expect, test } from "@jest/globals";
import validateDnsZoneRequirements from "../../../../../src/preflight/network/dns/zone/requirements.mjs";

test("requires exactly one SOA and at least one name server", () => {
  expect(validateDnsZoneRequirements("test.zone", 1, 1)).toEqual([]);
  expect(validateDnsZoneRequirements("test.zone", 0, 0)).toEqual([
    "FAIL test.zone: exactly one SOA record is required.",
    "FAIL test.zone: at least one NS record is required.",
  ]);
  expect(validateDnsZoneRequirements("test.zone", 2, 2)).toEqual([
    "FAIL test.zone: exactly one SOA record is required.",
  ]);
});
