import { expect, test } from "@jest/globals";
import createUnavailableMetricResult from "../../../../src/backend/metrics/result/unavailable.mjs";

test("maps errors to unavailable metric results", () => {
  const component = { id: "ntp", name: "NTP" };
  const metric = { type: "ntp" };
  expect(
    createUnavailableMetricResult(component, metric, new Error("offline"), "now"),
  ).toMatchObject({
    status: "unavailable",
    checkedAt: "now",
    detail: "offline",
    values: null,
  });
  expect(createUnavailableMetricResult(component, metric, "offline", null)).toMatchObject({
    status: "unavailable",
    checkedAt: null,
    detail: "Metric check failed",
    values: null,
  });
});
