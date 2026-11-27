import { expect, jest, test } from "@jest/globals";
import dispatchServiceMetric from "../../../../src/backend/metrics/collect/service-dispatch.mjs";

test("dispatches service metrics to the service collector", async () => {
  const readFile = jest.fn().mockResolvedValue("++ Cache DB RRsets ++\nA: 2\n++ Resolver ++\n");
  await expect(
    dispatchServiceMetric({ type: "dns-cache", path: "/stats" }, { readFile }),
  ).resolves.toEqual({ totals: { rrsets: 2 }, records: { A: 2 } });
  expect(readFile).toHaveBeenCalledWith("/stats", "utf8");
});

test.each([{ type: "interfaces" }, { type: "unknown" }])(
  "leaves non-service metric types for the shared collector: %j",
  (metric) => {
    expect(dispatchServiceMetric(metric)).toBeUndefined();
  },
);
