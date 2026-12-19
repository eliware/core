import { expect, jest, test } from "@jest/globals";
import createDeploymentStatus from "../../../../src/backend/deployment/status.mjs";
import restartCoreAfterUpdate from "../../../../src/backend/deployment/core/restart.mjs";

test("schedules restart when npm ci changes the installed Core version", async () => {
  const status = createDeploymentStatus({ runId: "123", status: "running", steps: [] });
  const scheduleRestart = jest.fn().mockResolvedValue(undefined);
  await expect(
    restartCoreAfterUpdate({
      previousVersion: "15.2.2",
      readVersion: jest.fn().mockResolvedValue("15.2.3"),
      scheduleRestart,
      runId: "123",
      repositoryPath: "/router/core",
      previousCommit: "a".repeat(40),
      catalogActions: [],
      status,
      serviceUnit: "core.service",
      port: 9400,
    }),
  ).resolves.toBe(true);
  expect(scheduleRestart).toHaveBeenCalledWith(
    expect.objectContaining({
      repositoryPath: "/router/core",
      serviceUnit: "core.service",
      port: 9400,
      status: expect.objectContaining({
        currentStep: "restart Core service",
        steps: [expect.objectContaining({ name: "restart Core service", status: "running" })],
      }),
    }),
  );
});

test.each([
  ["20.1.1", [{ operation: "restart", unit: "core.service" }], true],
  ["20.1.2", [{ operation: "restart", unit: "core.service" }], true],
  ["20.1.1", [{ operation: "reload", unit: "named.service" }], false],
])("schedules at most once for version %s and catalog %s", async (version, actions, expected) => {
  const status = createDeploymentStatus({ runId: "123", status: "running", steps: [] });
  const scheduleRestart = jest.fn().mockResolvedValue(undefined);
  await expect(
    restartCoreAfterUpdate({
      previousVersion: "20.1.1",
      readVersion: jest.fn().mockResolvedValue(version),
      catalogActions: actions,
      serviceUnit: "core.service",
      status,
      scheduleRestart,
    }),
  ).resolves.toBe(expected);
  expect(scheduleRestart).toHaveBeenCalledTimes(expected ? 1 : 0);
});

test("leaves an uncertain handoff for the worker or operator to resolve", async () => {
  const status = createDeploymentStatus({ runId: "123", status: "running", steps: [] });
  await expect(
    restartCoreAfterUpdate({
      previousVersion: "1",
      readVersion: async () => "2",
      status,
      scheduleRestart: async () => {
        throw Object.assign(new Error("unknown"), { handoffUnknown: true });
      },
    }),
  ).resolves.toBe(true);
  expect(status.get()).toMatchObject({
    status: "running",
    currentStep: "Core worker handoff unknown",
  });
});

test("preserves a terminal worker result when the launch response fails", async () => {
  const status = createDeploymentStatus({ runId: "123", status: "running", steps: [] });
  await restartCoreAfterUpdate({
    previousVersion: "1",
    readVersion: async () => "2",
    status,
    scheduleRestart: async ({ readStatus }) => {
      expect(readStatus().status).toBe("running");
      status.set({ runId: "123", status: "succeeded", steps: [] });
      throw Object.assign(new Error("unknown"), { handoffUnknown: true });
    },
  });
  expect(status.get().status).toBe("succeeded");
});
