import { expect, test } from "@jest/globals";
import isOlderDeploymentRun from "../../../../src/backend/deployment/status/run-order.mjs";

test.each([
  ["newer timestamp", "300", "2026-12-01T12:00:02.000Z", "200", "2026-12-01T12:00:00.000Z", false],
  ["older timestamp", "100", "2026-12-01T12:00:00.000Z", "200", "2026-12-01T12:00:01.000Z", true],
  [
    "larger snowflake at the same timestamp",
    "300",
    "2026-12-01T12:00:00.000Z",
    "200",
    "2026-12-01T12:00:00.000Z",
    false,
  ],
  [
    "smaller snowflake at the same timestamp",
    "100",
    "2026-12-01T12:00:00.000Z",
    "200",
    "2026-12-01T12:00:00.000Z",
    true,
  ],
  [
    "non-numeric IDs at the same timestamp",
    "run-new",
    "2026-12-01T12:00:00.000Z",
    "200",
    "2026-12-01T12:00:00.000Z",
    true,
  ],
  ["invalid timestamps", "300", "invalid", "200", "2026-12-01T12:00:00.000Z", false],
  ["same run", "200", "2026-12-01T12:00:00.000Z", "200", "2026-12-01T12:00:00.000Z", false],
])(
  "orders a run with %s correctly",
  (_case, incomingId, incomingStart, existingId, existingStart, expected) => {
    expect(
      isOlderDeploymentRun(
        { runId: incomingId, startedAt: incomingStart },
        { runId: existingId, startedAt: existingStart },
      ),
    ).toBe(expected);
  },
);

test("keeps a run without valid timestamps unordered", () => {
  expect(isOlderDeploymentRun({ runId: "300" }, { runId: "200", startedAt: "2026-12-01" })).toBe(
    false,
  );
  expect(isOlderDeploymentRun({ runId: "300", startedAt: "2026-12-01" }, { runId: "200" })).toBe(
    false,
  );
});

test("does not replace missing or identical run state", () => {
  expect(isOlderDeploymentRun({ runId: "100" }, undefined)).toBe(false);
  expect(isOlderDeploymentRun(undefined, { runId: "200" })).toBe(false);
});
