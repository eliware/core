import { expect, test } from "@jest/globals";
import assembleDeploymentManager from "../../../src/backend/deployment/manager.mjs";

test("assembles a manager with persisted deployment status", () => {
  const manager = assembleDeploymentManager({
    repositoryPath: ".",
    branch: "main",
    notify: async () => {},
    run: async () => ({ stdout: "" }),
    recover: async () => {},
    now: () => new Date("2026-11-27T12:00:00.000Z"),
    createRunId: () => "run-id",
    snowflake: {},
    acquireLock: () => () => {},
    loadCatalog: () => null,
    readVersion: async () => null,
    scheduleRestart: async () => {},
    serviceUnit: "core.service",
    dashboardPort: 9300,
  });
  expect(manager.getStatus()).toHaveProperty("status");
  expect(manager.start).toEqual(expect.any(Function));
});
