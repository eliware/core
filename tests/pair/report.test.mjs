import { expect, test } from "@jest/globals";
import formatPairReport from "../../src/pair/report.mjs";

test("formats a successful pair comparison", () => {
  expect(
    formatPairReport({
      errors: [],
      matchingPaths: ["named.conf", "zone.db"],
      variants: ["keepalived.conf"],
      pairValid: true,
    }),
  ).toEqual({
    ok: true,
    lines: [
      "PASS matching configuration inventory (2 files)",
      "PASS reciprocal FRR, Kea, Keepalived, and conntrackd settings",
      "PASS expected HA differences (1 files)",
      "HA-specific files (1): keepalived.conf",
    ],
  });
});

test("formats invalid and failed comparisons", () => {
  expect(
    formatPairReport({
      errors: ["peer data differs"],
      matchingPaths: ["named.conf"],
      variants: [],
      pairValid: false,
    }),
  ).toEqual({
    ok: false,
    lines: ["FAIL configuration comparison (1 issues)", "FAIL peer data differs"],
  });
});
