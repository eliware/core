import { expect, test } from "@jest/globals";
import getDefaultZoneOrigin from "../../../../../../../src/backend/metrics/collect/services/dns/zone/default-origin.mjs";

test.each([
  ["db.example.test", "db.example.test."],
  ["/etc/named/zones/example.zone", "example."],
  ["/etc/named/zones/example.dns", "example."],
  ["example", "example."],
])("derives a default zone origin from %s", (fileName, origin) => {
  expect(getDefaultZoneOrigin(fileName)).toBe(origin);
});
