import { expect, jest, test } from "@jest/globals";
import collectMetricResult from "../../../src/backend/metrics/result.mjs";

const component = { id: "ntp", name: "NTP" };
const checkedAt = "2026-11-26T12:00:00.000Z";

test("returns a healthy metric result", async () => {
  const metric = { type: "ntp" };
  const values = { synchronized: true };
  const now = () => new Date(checkedAt);
  const collect = jest.fn().mockResolvedValue(values);
  await expect(collectMetricResult(component, metric, collect, now)).resolves.toEqual({
    id: "ntp",
    name: "NTP",
    type: "ntp",
    status: "healthy",
    checkedAt,
    detail: null,
    values,
  });
  expect(collect).toHaveBeenCalledWith(metric, { now });
});

test("returns unhealthy and unavailable metric results", async () => {
  const now = () => new Date(checkedAt);
  await expect(
    collectMetricResult(component, { type: "ntp" }, async () => ({ synchronized: false }), now),
  ).resolves.toMatchObject({
    status: "unhealthy",
    detail: "The component reports an unhealthy state",
  });
  await expect(
    collectMetricResult(
      component,
      { type: "ntp" },
      async () => {
        throw "offline";
      },
      now,
    ),
  ).resolves.toMatchObject({ status: "unavailable", detail: "Metric check failed", values: null });
});

test("preserves a missing timestamp when clock creation fails", async () => {
  await expect(
    collectMetricResult(
      component,
      { type: "ntp" },
      async () => {
        throw new Error("offline");
      },
      () => {
        throw new Error("clock unavailable");
      },
    ),
  ).resolves.toMatchObject({ status: "unavailable", checkedAt: null, detail: "clock unavailable" });
});
