import { expect, test } from "@jest/globals";
import parseDnsRecordMetadata from "../../../../src/dns/zone/record/metadata.mjs";

test("parses TTL, class, type, and data for explicit owners", () => {
  expect(parseDnsRecordMetadata(["www", "300", "CH", "A", "192.0.2.1"])).toMatchObject({
    omittedOwner: false,
    typeIndex: 3,
    type: "A",
    ttl: "300",
    class: "CH",
    data: "192.0.2.1",
  });
});

test("parses record metadata when the owner is omitted", () => {
  expect(parseDnsRecordMetadata(["IN", "AAAA", "2001:db8::1"], "  IN AAAA")).toMatchObject({
    omittedOwner: true,
    type: "AAAA",
    data: "2001:db8::1",
  });
});

test("parses unit-based TTL values", () => {
  expect(parseDnsRecordMetadata(["www", "1h", "A", "192.0.2.1"])).toMatchObject({
    ttl: "1h",
    type: "A",
  });
});

test("handles missing metadata tokens safely", () => {
  expect(parseDnsRecordMetadata(["www", undefined, "A", "192.0.2.1"]).ttl).toBeNull();
});
