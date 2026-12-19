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

test.each([false, true])(
  "restores dependencies after commit restore with failure %s",
  async (fails) => {
    const steps = [];
    const run = jest.fn(async (command) => {
      if (command === "npm" && fails) throw new Error("install failed");
      return {};
    });
    const result = await restorePreviousCommit({
      run,
      repositoryPath: "/router",
      previousCommit: "abc",
      steps,
      dependenciesAttempted: true,
    });
    expect(run.mock.calls.map(([command]) => command)).toEqual(["git", "npm"]);
    expect(run).toHaveBeenLastCalledWith("npm", ["ci", "--include=dev"], {
      cwd: "/router",
      timeout: 900_000,
    });
    expect(result).toBe(fails ? "Previous dependency restore failed: install failed" : undefined);
    expect(steps.at(-1)).toEqual({
      name: "restore previous dependencies",
      status: fails ? "failed" : "passed",
    });
  },
);

test("reports a non-Error dependency failure", async () => {
  const run = async (command) => {
    if (command === "npm") throw "install denied";
  };
  await expect(
    restorePreviousCommit({
      run,
      repositoryPath: "/router",
      previousCommit: "abc",
      steps: [],
      dependenciesAttempted: true,
    }),
  ).resolves.toBe("Previous dependency restore failed: install denied");
});
