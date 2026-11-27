import { expect, jest, test } from "@jest/globals";
import createAdmissionLockLifecycle from "../../../../src/backend/deployment/admission/lock-lifecycle.mjs";

test("tracks active lock release state", () => {
  const lifecycle = createAdmissionLockLifecycle();
  const release = lifecycle.start(jest.fn());
  expect(lifecycle.isActive()).toBe(true);
  release();
  expect(lifecycle.isActive()).toBe(false);
  expect(lifecycle.retryPendingRelease()).toBe(true);
});

test("keeps failed releases pending until a retry succeeds", () => {
  const lifecycle = createAdmissionLockLifecycle();
  const releaseLock = jest.fn().mockImplementationOnce(() => {
    throw new Error("temporary failure");
  });
  const release = lifecycle.start(releaseLock);
  expect(() => release()).toThrow("temporary failure");
  expect(lifecycle.isActive()).toBe(false);
  expect(lifecycle.retryPendingRelease()).toBe(true);
  expect(releaseLock).toHaveBeenCalledTimes(2);
});

test("reports a failed retry without dropping its pending state", () => {
  const lifecycle = createAdmissionLockLifecycle();
  const releaseLock = jest.fn().mockImplementation(() => {
    throw new Error("still failing");
  });
  expect(() => lifecycle.start(releaseLock)()).toThrow("still failing");
  expect(lifecycle.retryPendingRelease()).toBe(false);
  expect(lifecycle.retryPendingRelease()).toBe(false);
  expect(releaseLock).toHaveBeenCalledTimes(3);
});
