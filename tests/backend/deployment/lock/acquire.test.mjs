import { expect, jest, test } from "@jest/globals";
import createFileSystem from "../../../../test-fixtures/deployment-lock-fs.mjs";
import createDeploymentLockFile from "../../../../src/backend/deployment/lock/acquire.mjs";

test("writes the owner process id to a new lock", () => {
  const fileSystem = createFileSystem();
  const descriptor = createDeploymentLockFile(
    "/tmp/lock",
    "/tmp/lock.recovery",
    fileSystem,
    null,
    42,
  );
  expect(fileSystem.files.get("/tmp/lock")).toBe("42");
  expect(descriptor).toBeDefined();
});

test("removes a new lock when writing its owner fails", () => {
  const fileSystem = createFileSystem();
  const closeSync = jest.spyOn(fileSystem, "closeSync");
  fileSystem.writeFileSync = () => {
    throw new Error("write failed");
  };
  expect(() =>
    createDeploymentLockFile("/tmp/lock", "/tmp/lock.recovery", fileSystem, null, 42),
  ).toThrow("write failed");
  expect(closeSync).toHaveBeenCalledTimes(1);
  expect(fileSystem.files.has("/tmp/lock")).toBe(false);
});

test("rethrows storage failures during lock creation", () => {
  const fileSystem = createFileSystem();
  fileSystem.openSync = () => {
    throw new Error("lock storage unavailable");
  };
  expect(() =>
    createDeploymentLockFile("/tmp/lock", "/tmp/lock.recovery", fileSystem, null, 42),
  ).toThrow("lock storage unavailable");
});
