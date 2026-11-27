import { expect, jest, test } from "@jest/globals";
import rollback from "../../../../src/backend/deployment/restart-worker/rollback.mjs";

test("restores the previous commit and dependencies", async () => {
  const run = jest.fn().mockResolvedValue({});
  const steps = [];
  await rollback({ previousCommit: "abc", repositoryPath: "/router" }, steps, run);
  expect(run.mock.calls).toEqual([
    ["git", ["reset", "--hard", "abc"], { cwd: "/router" }],
    ["npm", ["ci", "--include=dev"], { cwd: "/router", timeout: 900_000 }],
  ]);
  expect(steps).toEqual([
    { name: "restore previous commit", status: "passed" },
    { name: "restore previous dependencies", status: "passed" },
  ]);
});
test("stops rollback when commit restoration fails", async () => {
  const run = jest.fn().mockRejectedValue(new Error("reset denied"));
  await expect(
    rollback({ previousCommit: "abc", repositoryPath: "/router" }, [], run),
  ).rejects.toThrow("reset denied");
  expect(run).toHaveBeenCalledTimes(1);
});
