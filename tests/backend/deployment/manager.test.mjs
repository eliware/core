import { expect, test } from "@jest/globals";
import assembleDeploymentManager from "../../../src/backend/deployment/manager.mjs";
import createDeploymentManager from "../../../src/backend/deployment.mjs";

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

test("generates distinct Snowflake identities for active instances", async () => {
  const commit = "a".repeat(40);
  const run = async (_command, args) => ({
    stdout: args[0] === "branch" ? "main\n" : args[0] === "rev-parse" ? `${commit}\n` : "",
  });
  const createManager = (workerId, processId) =>
    createDeploymentManager({
      repositoryPath: `/router/core${workerId}`,
      run,
      acquireLock: () => () => {},
      readVersion: async () => null,
      loadCatalog: () => null,
      recover: async () => {},
      now: () => new Date("2026-11-18T12:00:00.000Z"),
      snowflake: { workerId, processId },
    });
  const first = createManager(1, 2);
  const second = createManager(2, 1);

  const firstStart = first.start("delivery-one", { after: commit });
  const secondStart = second.start("delivery-two", { after: commit });
  expect(firstStart.runId).not.toBe(secondStart.runId);
  for (let attempt = 0; attempt < 1000; attempt += 1) {
    if (first.getStatus().status === "succeeded" && second.getStatus().status === "succeeded")
      return;
    await Promise.resolve();
  }
  throw new Error("Deployment managers did not finish successfully.");
});
