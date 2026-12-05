import { expect, test } from "@jest/globals";
import assertDnsZoneFileWithinDirectory from "../../../../../../../src/backend/metrics/collect/services/dns/zone-files/path-policy.mjs";

test("accepts a file within its zone directory", () => {
  expect(() => assertDnsZoneFileWithinDirectory("/zones", "/zones/example.zone")).not.toThrow();
});

test.each(["/private/secret.zone", "/zones/../private/secret.zone"])(
  "rejects a file outside its zone directory",
  (path) => {
    expect(() => assertDnsZoneFileWithinDirectory("/zones", path)).toThrow(
      "outside its configured directory",
    );
  },
);
