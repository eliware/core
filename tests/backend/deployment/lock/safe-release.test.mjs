import { expect, jest, test } from "@jest/globals";
import createSafeReleaseDeploymentLock from "../../../../src/backend/deployment/lock/safe-release.mjs";

test("releases an existing deployment lock", () => {
  const releaseLock = jest.fn();
  const status = { update: jest.fn() };
  createSafeReleaseDeploymentLock({ releaseLock, status })();
  expect(releaseLock).toHaveBeenCalledTimes(1);
  expect(status.update).not.toHaveBeenCalled();
});

test("records lock cleanup failures", () => {
  const status = { update: jest.fn() };
  createSafeReleaseDeploymentLock({
    releaseLock: () => {
      throw new Error("lock busy");
    },
    status,
  })();
  expect(status.update).toHaveBeenCalledWith({
    lockReleaseError: "Deployment lock cleanup failed.",
  });
});
