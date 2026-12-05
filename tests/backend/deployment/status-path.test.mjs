import { expect, test } from "@jest/globals";
import { join, resolve } from "node:path";
import getPersistedStatusPaths from "../../../src/backend/deployment/status-path.mjs";

test("builds paths for persisted status and Git metadata", () => {
  expect(getPersistedStatusPaths("/router")).toEqual({
    gitPath: join("/router", ".git"),
    statusPath: join("/router", ".git", "eliware-core-deployment-status.json"),
  });
});

test("returns no paths when the repository path is absent", () => {
  expect(getPersistedStatusPaths(undefined)).toBeUndefined();
});

test("stores status in linked worktree Git metadata", () => {
  const fs = { readFileSync: () => "gitdir: ../../.git/worktrees/router" };
  const worktreePath = "/repo/worktrees/router";
  const gitPath = resolve(worktreePath, "../../.git/worktrees/router");
  expect(getPersistedStatusPaths(worktreePath, fs)).toEqual({
    gitPath,
    statusPath: join(gitPath, "eliware-core-deployment-status.json"),
  });
});
