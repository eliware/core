import { expect, jest, test } from "@jest/globals";
import approved from "../../../src/backend/deployment/approved-revision.mjs";
test("requires the signed revision to match the fetched branch tip", async () => {
  const revision = "b".repeat(40);
  const options = {
    branch: "main",
    repositoryPath: "/router",
    run: jest.fn().mockResolvedValue({ stdout: revision }),
    runStep: jest.fn(),
  };
  await expect(approved(options)).rejects.toThrow("invalid signed");
  expect(options.runStep).not.toHaveBeenCalled();
  await expect(approved({ ...options, revision: "c".repeat(40) })).rejects.toThrow("branch tip");
  await expect(approved({ ...options, revision })).resolves.toBe(revision);
  expect(options.runStep).toHaveBeenCalledWith("fetch approved branch", "git", [
    "fetch",
    "origin",
    "refs/heads/main",
  ]);
});
