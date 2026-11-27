import { expect, jest, test } from "@jest/globals";
import recoverDeploymentWorkflow from "../../../src/backend/deployment/recovery.mjs";

test("runs rollback recovery through the workflow adapter", async () => {
  const run = jest.fn().mockResolvedValue({});
  const steps = [];
  await expect(
    recoverDeploymentWorkflow({ run, repositoryPath: "/router", previousCommit: "abc", steps }),
  ).resolves.toBeUndefined();
  expect(run).toHaveBeenCalledWith("git", ["reset", "--hard", "abc"], { cwd: "/router" });
  expect(steps).toEqual([{ name: "restore previous commit", status: "passed" }]);
});
