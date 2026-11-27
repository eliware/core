import { expect, jest, test } from "@jest/globals";
import getRepositoryStatus from "../../../src/backend/deployment/repository-status.mjs";

test("returns trimmed Git status output", async () => {
  const run = jest.fn().mockResolvedValue({ stdout: " M config.yml\n" });

  await expect(getRepositoryStatus(run, "/router")).resolves.toBe("M config.yml");
  expect(run).toHaveBeenCalledWith("git", ["status", "--porcelain"], { cwd: "/router" });
});

test("accepts missing status output and rejects a failed Git command", async () => {
  await expect(getRepositoryStatus(jest.fn().mockResolvedValue({}), "/router")).resolves.toBe("");
  await expect(
    getRepositoryStatus(jest.fn().mockResolvedValue({ code: 1 }), "/router"),
  ).rejects.toThrow("Git status exited with code 1.");
});
