import { expect, jest, test } from "@jest/globals";
import handleDeploymentFailure from "../../../src/backend/deployment/failure.mjs";

test("recovers, records failure status, releases its lock, and notifies", async () => {
  let current;
  const status = {
    get: () => current,
    set: (value) => {
      current = value;
    },
    update: (value) => {
      current = { ...current, ...value };
    },
  };
  const recover = jest.fn().mockRejectedValue("rollback unavailable");
  const releaseLock = jest.fn();
  const notify = jest.fn();
  const steps = [{ name: "reload", status: "failed" }];
  await handleDeploymentFailure({
    error: new Error("reload failed"),
    event: "push",
    runId: "run-7",
    branch: "main",
    githubPayload: {},
    repositoryPath: "/router",
    run: jest.fn(),
    recover,
    now: () => new Date("2026-11-26T12:01:00.000Z"),
    startedAt: "2026-11-26T12:00:00.000Z",
    previousCommit: "abc",
    reloadStarted: true,
    catalogActions: [],
    steps,
    status,
    releaseLock,
    notify,
  });
  expect(recover).toHaveBeenCalledWith(
    expect.objectContaining({ previousCommit: "abc", reloadStarted: true, catalogActions: [] }),
  );
  expect(current).toMatchObject({
    status: "failed",
    recovery: "Recovery failed: rollback unavailable",
    error: "reload failed",
  });
  expect(releaseLock).toHaveBeenCalledTimes(1);
  expect(notify).toHaveBeenCalledWith(
    expect.objectContaining({ title: expect.stringContaining("failed") }),
  );
});

test("skips recovery when deployment has no previous commit", async () => {
  const recover = jest.fn();
  const status = { get: () => ({}), set: jest.fn(), update: jest.fn() };
  await handleDeploymentFailure({
    error: new Error("setup failed"),
    event: "push",
    runId: "run-8",
    now: () => new Date("2026-11-26T12:01:00.000Z"),
    startedAt: null,
    steps: [],
    status,
    releaseLock: jest.fn(),
    notify: jest.fn(),
    recover,
  });
  expect(recover).not.toHaveBeenCalled();
  expect(status.set).toHaveBeenCalledWith(expect.objectContaining({ status: "failed" }));
});
