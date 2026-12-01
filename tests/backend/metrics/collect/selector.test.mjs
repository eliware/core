import { expect, test } from "@jest/globals";
import selectMetricCollector from "../../../../src/backend/metrics/collect/selector.mjs";
import collectRouterMetric from "../../../../src/backend/metrics/collect/router.mjs";
import dispatchServiceMetric from "../../../../src/backend/metrics/collect/service-dispatch.mjs";

test("selects the router or service collector by metric type", () => {
  expect(selectMetricCollector({ type: "interfaces" })).toBe(collectRouterMetric);
  expect(selectMetricCollector({ type: "ntp" })).toBe(dispatchServiceMetric);
});
