import { expect, test } from "@jest/globals";
import createMetricsConfiguration from "../../../src/backend/metrics/configuration.mjs";

test("combines selected metric sources with matching initial status records", () => {
  const configuration = createMetricsConfiguration({
    components: [{ id: "dns", name: "DNS", metrics: [{ type: "dns-cache" }] }],
  });
  expect(configuration.configured.at(-1)).toMatchObject({
    component: { id: "dns", name: "DNS" },
    metric: { type: "dns-cache" },
  });
  expect(configuration.initialStatus.checkedAt).toBeNull();
  expect(configuration.initialStatus.components.map(({ type }) => type)).toEqual(
    configuration.configured.map(({ metric }) => metric.type),
  );
});
