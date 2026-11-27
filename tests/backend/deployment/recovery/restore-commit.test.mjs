import { expect, jest, test } from "@jest/globals";
import restorePreviousCommit from "../../../../src/backend/deployment/recovery/restore-commit.mjs";

test("restores the requested prior commit and records success", async () => {
  const run = jest.fn().mockResolvedValue({});
  const steps = [];
  await expect(
    restorePreviousCommit({ run, repositoryPath: "/router", previousCommit: "abc", steps }),
  ).resolves.toBeUndefined();
  expect(run).toHaveBeenCalledWith("git", ["reset", "--hard", "abc"], { cwd: "/router" });
  expect(steps).toEqual([{ name: "restore previous commit", status: "passed" }]);
});

test("reports a failed commit restore", async () => {
  const steps = [];
  await expect(
    restorePreviousCommit({
      run: jest.fn().mockRejectedValue(new Error("reset denied")),
      repositoryPath: "/router",
      previousCommit: "abc",
      steps,
    }),
  ).resolves.toBe("Previous commit restore failed: reset denied");
  expect(steps).toEqual([{ name: "restore previous commit", status: "failed" }]);
});
