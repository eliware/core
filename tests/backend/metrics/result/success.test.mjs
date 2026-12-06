import { expect, test } from "@jest/globals";
import createMetricResult from "../../../../src/backend/metrics/result/success.mjs";

test("maps successful values to healthy and unhealthy metric results", () => {
  const component = { id: "ntp", name: "NTP" };
  const metric = { type: "ntp" };
  expect(createMetricResult(component, metric, { synchronized: true }, "now")).toMatchObject({
    status: "healthy",
    detail: null,
    values: { synchronized: true },
  });
  expect(createMetricResult(component, metric, { synchronized: false }, "now")).toMatchObject({
    status: "unhealthy",
    detail: "The component reports an unhealthy state",
  });
});
