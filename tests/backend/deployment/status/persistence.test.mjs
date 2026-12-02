import { expect, jest, test } from "@jest/globals";
import createStatusPersistence from "../../../../src/backend/deployment/status/persistence.mjs";

test("loads persisted JSON and saves only inside Git metadata", () => {
  const files = new Map([["status", '{"status":"running"}']]);
  const fs = {
    readFileSync: (path) => files.get(path),
    existsSync: () => true,
    writeFileSync: (path, value) => files.set(path, value),
    renameSync: (from, to) => {
      files.set(to, files.get(from));
      files.delete(from);
    },
    unlinkSync: (path) => files.delete(path),
  };
  const persistence = createStatusPersistence({ gitPath: ".git", statusPath: "status" }, fs);
  expect(persistence.load()).toEqual({ status: "running" });
  persistence.save({ status: "done" });
  expect(persistence.load()).toEqual({ status: "done" });
});

test("skips writes when Git metadata is unavailable", () => {
  const writeFileSync = jest.fn();
  const persistence = createStatusPersistence(
    { gitPath: ".git", statusPath: "status" },
    { existsSync: () => false, writeFileSync },
  );
  persistence.save({ status: "running" });
  expect(writeFileSync).not.toHaveBeenCalled();
});

test.each(["writeFileSync", "renameSync"])("logs a failed atomic status %s", (operation) => {
  const files = new Map([["status", '{"status":"previous"}']]);
  const fs = {
    existsSync: () => true,
    writeFileSync(path, value) {
      if (operation === "writeFileSync") throw new Error("write failed");
      files.set(path, value);
    },
    renameSync(from, to) {
      if (operation === "renameSync") throw new Error("rename failed");
      files.set(to, files.get(from));
      files.delete(from);
    },
    unlinkSync: (path) => files.delete(path),
    readFileSync: (path) => files.get(path),
  };
  const persistence = createStatusPersistence({ gitPath: ".git", statusPath: "status" }, fs);
  const logError = jest.spyOn(console, "error").mockImplementation(() => {});
  try {
    expect(() => persistence.save({ status: "new" })).not.toThrow();
    expect(persistence.load()).toEqual({ status: "previous" });
    expect(logError).toHaveBeenCalledWith(
      "Core could not save deployment status.",
      expect.any(Error),
    );
  } finally {
    logError.mockRestore();
  }
});

test("logs a failed write when temporary file cleanup is unavailable", () => {
  const persistence = createStatusPersistence(
    { gitPath: ".git", statusPath: "status" },
    {
      existsSync: () => true,
      writeFileSync: () => {
        throw new Error("write failed");
      },
    },
  );
  const logError = jest.spyOn(console, "error").mockImplementation(() => {});
  try {
    expect(() => persistence.save({ status: "running" })).not.toThrow();
    expect(logError).toHaveBeenCalledWith(
      "Core could not save deployment status.",
      expect.any(Error),
    );
  } finally {
    logError.mockRestore();
  }
});
