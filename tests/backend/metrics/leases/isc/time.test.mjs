import { expect, test } from "@jest/globals";
import parseIscTime from "../../../../../src/backend/metrics/leases/isc/time.mjs";

test("parses ISC lease date and time values", () => {
  expect(parseIscTime("2026/11/19 13:00:00")).toBe(Date.parse("2026-11-19T13:00:00Z"));
});

test.each([undefined, "", "invalid"])("returns undefined for an invalid ISC time %s", (value) => {
  expect(parseIscTime(value)).toBeUndefined();
});
