import { expect, jest, test } from "@jest/globals";
import completeDeployment from "../../../src/backend/deployment/completion.mjs";

test("sets the successful status, releases the lock, and notifies", async () => {
  const status = {
    get: () => ({ currentStep: null }),
    set: jest.fn(),
    update: jest.fn(),
  };
  const releaseLock = jest.fn();
  const notify = jest.fn().mockResolvedValue(undefined);
  await completeDeployment({
    status,
    runId: "run-1",
    event: "delivery",
    startedAt: "2026-11-19T12:00:00.000Z",
    finishedAt: "2026-11-19T12:01:00.000Z",
    steps: [],
    releaseLock,
    notify,
    branch: "main",
    githubPayload: {},
  });
  expect(status.set).toHaveBeenCalledWith(
    expect.objectContaining({ runId: "run-1", status: "succeeded", steps: [] }),
  );
  expect(releaseLock).toHaveBeenCalledTimes(1);
  expect(notify).toHaveBeenCalledTimes(1);
});
