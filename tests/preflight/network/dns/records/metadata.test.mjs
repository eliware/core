import { expect, test } from "@jest/globals";
import parseDnsRecordOptions from "../../../../../src/preflight/network/dns/records/metadata.mjs";

test("returns a supported record type after valid options", () => {
  expect(parseDnsRecordOptions(["@", "3600", "IN", "A", "192.0.2.1"])).toEqual({
    typeIndex: 3,
    type: "A",
  });
});

test.each([[["@", "soon", "A", "192.0.2.1"]], [["@", "IN", "UNKNOWN", "value"]]])(
  "rejects invalid record options or types",
  (tokens) => {
    expect(parseDnsRecordOptions(tokens)).toBeNull();
  },
);
