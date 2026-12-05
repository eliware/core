import { expect, test } from "@jest/globals";
import normalizeDnsZoneOwner from "../../../../../../../../../src/backend/metrics/collect/services/dns/zone/record/owner/name.mjs";

test("normalizes root, relative, and absolute owners", () => {
  expect(normalizeDnsZoneOwner("@", "example.test.")).toBe("example.test.");
  expect(normalizeDnsZoneOwner("www", "example.test.")).toBe("www.example.test.");
  expect(normalizeDnsZoneOwner("mail.example.test.", "example.test.")).toBe("mail.example.test.");
  expect(normalizeDnsZoneOwner("www", ".")).toBe("www.");
});
