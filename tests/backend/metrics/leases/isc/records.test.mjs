import { expect, test } from "@jest/globals";
import parseIscLeaseRecords from "../../../../../src/backend/metrics/leases/isc/records.mjs";

test("parses lease addresses, timestamps, and binding states", () => {
  expect(
    parseIscLeaseRecords(
      "lease 10.0.0.2 { starts 4 2026/11/19 11:00:00; ends 4 2026/11/19 13:00:00; binding state active; }",
    ),
  ).toEqual([
    {
      address: "10.0.0.2",
      startedAt: Date.parse("2026-11-19T11:00:00Z"),
      expiresAt: Date.parse("2026-11-19T13:00:00Z"),
      binding: "active",
    },
  ]);
});

test("returns undefined timestamps for missing or malformed lease dates", () => {
  expect(parseIscLeaseRecords("lease 10.0.0.3 { ends invalid; }\n")[0]).toEqual({
    address: "10.0.0.3",
    startedAt: undefined,
    expiresAt: undefined,
    binding: undefined,
  });
  expect(parseIscLeaseRecords("")).toEqual([]);
});
