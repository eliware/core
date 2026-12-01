import { expect, jest, test } from "@jest/globals";
import createLocalStatusSnapshot from "../../../src/backend/integrations/local-status.mjs";

test("builds the local health, metrics, and deployment snapshot", () => {
  const healthMonitor = { getStatus: jest.fn(() => ({ status: "healthy" })) };
  const metricsMonitor = { getStatus: jest.fn(() => ({ components: [] })) };
  const deployment = { getStatus: jest.fn(() => ({ status: "idle" })) };

  expect(createLocalStatusSnapshot(healthMonitor, metricsMonitor, deployment)()).toEqual({
    health: { status: "healthy" },
    metrics: { components: [] },
    deployment: { status: "idle" },
  });
  expect(healthMonitor.getStatus).toHaveBeenCalledTimes(1);
  expect(metricsMonitor.getStatus).toHaveBeenCalledTimes(1);
  expect(deployment.getStatus).toHaveBeenCalledTimes(1);
});
