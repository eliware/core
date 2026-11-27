import { expect, test } from "@jest/globals";
import formatDeploymentDuration from "../../../../src/backend/deployment/notification/duration.mjs";

test("formats elapsed time in whole seconds", () => {
  expect(formatDeploymentDuration("2026-11-26T12:00:00.000Z", "2026-11-26T12:00:08.400Z")).toBe(
    "8 seconds",
  );
});

test.each([
  [undefined, "2026-11-26T12:00:08.000Z"],
  ["2026-11-26T12:00:08.000Z", undefined],
  ["invalid", "2026-11-26T12:00:08.000Z"],
  ["2026-11-26T12:00:08.000Z", "2026-11-26T12:00:07.000Z"],
])("omits invalid duration boundaries", (startedAt, finishedAt) => {
  expect(formatDeploymentDuration(startedAt, finishedAt)).toBeUndefined();
});
