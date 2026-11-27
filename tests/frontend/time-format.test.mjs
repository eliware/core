import { expect, test } from "@jest/globals";
import formatTime from "../../src/frontend/time-format.mjs";

test("formats valid dates and marks missing or invalid dates", () => {
  const value = "2026-11-18T12:00:00.000Z";
  expect(formatTime(value)).toBe(new Date(value).toLocaleString());
  expect(formatTime(undefined)).toBe("—");
  expect(formatTime("invalid")).toBe("—");
});
