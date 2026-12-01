import { expect, test } from "@jest/globals";
import isDnsRecordType from "../../../../src/dns/zone/record/types.mjs";

test.each(["A", "aaaa", "SOA", "HTTPS", "TXT"])("recognizes DNS type %s", (type) => {
  expect(isDnsRecordType(type)).toBe(true);
});

test.each(["UNKNOWN", "A1", "", undefined])("rejects unknown DNS type %s", (type) => {
  expect(isDnsRecordType(type)).toBe(false);
});
