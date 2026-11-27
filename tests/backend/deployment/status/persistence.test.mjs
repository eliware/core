import { expect, jest, test } from "@jest/globals";
import createStatusPersistence from "../../../../src/backend/deployment/status/persistence.mjs";

test("loads persisted JSON and saves only inside Git metadata", () => {
  const files = new Map([["status", '{"status":"running"}']]);
  const fs = {
    readFileSync: (path) => files.get(path),
    existsSync: () => true,
    writeFileSync: (path, value) => files.set(path, value),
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
