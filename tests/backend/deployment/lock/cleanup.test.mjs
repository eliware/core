import { expect, jest, test } from "@jest/globals";
import createFileSystem from "../../../../test-fixtures/deployment-lock-fs.mjs";
import createLockRelease from "../../../../src/backend/deployment/lock/cleanup.mjs";

test("closes and removes the lock once, including after an unlink retry", () => {
  const fileSystem = createFileSystem();
  const descriptor = fileSystem.openSync("/tmp/lock", "wx", 0o600);
  const closeSync = jest.spyOn(fileSystem, "closeSync");
  const unlinkSync = fileSystem.unlinkSync;
  let fail = true;
  fileSystem.unlinkSync = (path) => {
    if (fail) {
      fail = false;
      throw new Error("unlink failed");
    }
    unlinkSync(path);
  };
  const release = createLockRelease("/tmp/lock", descriptor, fileSystem);
  expect(release).toThrow("unlink failed");
  expect(release).not.toThrow();
  expect(closeSync).toHaveBeenCalledTimes(1);
});
