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

test("does not let a late save from an older run replace a newer deployment", () => {
  const files = new Map([
    [
      "status",
      JSON.stringify({ runId: "200", startedAt: "2026-12-01T12:00:01.000Z", status: "running" }),
    ],
  ]);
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
  persistence.save({ runId: "100", startedAt: "2026-12-01T12:00:00.000Z", status: "succeeded" });
  expect(persistence.load()).toEqual({
    runId: "200",
    startedAt: "2026-12-01T12:00:01.000Z",
    status: "running",
  });
});

test("allows status updates for the currently persisted run", () => {
  const files = new Map([
    [
      "status",
      JSON.stringify({ runId: "100", startedAt: "2026-12-01T12:00:00.000Z", status: "running" }),
    ],
  ]);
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
  persistence.save({ runId: "100", startedAt: "2026-12-01T12:00:00.000Z", status: "succeeded" });
  expect(persistence.load().status).toBe("succeeded");
});

test.each([
  ["newer timestamp", "300", "2026-12-01T12:00:02.000Z", "200", "2026-12-01T12:00:00.000Z", true],
  [
    "larger snowflake at the same timestamp",
    "300",
    "2026-12-01T12:00:00.000Z",
    "200",
    "2026-12-01T12:00:00.000Z",
    true,
  ],
  [
    "smaller snowflake at the same timestamp",
    "100",
    "2026-12-01T12:00:00.000Z",
    "200",
    "2026-12-01T12:00:00.000Z",
    false,
  ],
  [
    "non-numeric IDs at the same timestamp",
    "run-new",
    "2026-12-01T12:00:00.000Z",
    "200",
    "2026-12-01T12:00:00.000Z",
    true,
  ],
  ["invalid timestamps", "300", "invalid", "200", "2026-12-01T12:00:00.000Z", false],
  ["missing current timestamp", "300", undefined, "200", "2026-12-01T12:00:00.000Z", false],
  ["missing incoming timestamp", "300", "2026-12-01T12:00:00.000Z", "200", undefined, false],
])(
  "handles a current status with %s",
  (_case, currentRunId, currentStart, incomingRunId, incomingStart, keepCurrent) => {
    const current = { runId: currentRunId, startedAt: currentStart, status: "running" };
    const files = new Map([["status", JSON.stringify(current)]]);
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
    const older = {
      runId: incomingRunId,
      startedAt: incomingStart,
      status: "succeeded",
    };
    persistence.save(older);
    expect(persistence.load()).toEqual(keepCurrent ? current : older);
  },
);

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
