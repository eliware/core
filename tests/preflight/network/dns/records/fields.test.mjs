import { expect, test } from "@jest/globals";
import validateDnsRecordFields from "../../../../../src/preflight/network/dns/records/fields.mjs";

test("validates address, target, and text record fields", () => {
  expect(validateDnsRecordFields("A", ["192.0.2.1"])).toBeNull();
  expect(validateDnsRecordFields("MX", ["10", "mail.test."])).toBeNull();
  expect(validateDnsRecordFields("TXT", ['"value"'])).toBeNull();
  expect(validateDnsRecordFields("A", ["invalid"])).toBe("A record has an invalid address");
});
