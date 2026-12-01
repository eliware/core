import { expect, test } from "@jest/globals";
import createDnsZoneRecord from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/record/record.mjs";

test("maps parsed fields and owner into a resource record", () => {
  expect(
    createDnsZoneRecord({ type: "A", ttl: "300", class: "CH", data: "192.0.2.10" }, "www.example."),
  ).toEqual({
    name: "www.example.",
    type: "A",
    ttl: "300",
    class: "CH",
    data: "192.0.2.10",
  });
});
test("uses the default class from parsed fields", () => {
  expect(
    createDnsZoneRecord({ type: "A", ttl: "300", class: "IN", data: "192.0.2.10" }, "www."),
  ).toMatchObject({ class: "IN", ttl: "300" });
});
