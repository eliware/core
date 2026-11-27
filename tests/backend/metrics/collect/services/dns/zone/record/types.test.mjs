import { expect, test } from "@jest/globals";
import isDnsRecordType from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/record/types.mjs";

test.each(["A", "aaaa", "SOA", "HTTPS", "TXT"])("recognizes record type %s", (type) => {
  expect(isDnsRecordType(type)).toBe(true);
});

test.each(["UNKNOWN", "A1", ""])("rejects unknown record type %s", (type) => {
  expect(isDnsRecordType(type)).toBe(false);
});
