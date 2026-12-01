import { expect, jest, test } from "@jest/globals";
import replayPreviousConfiguration from "../../../../../src/backend/deployment/recovery/replay/actions.mjs";

test("replays the reload script when no catalog actions exist", async () => {
  const run = jest.fn().mockResolvedValue({});
  const steps = [];
  await expect(
    replayPreviousConfiguration({ run, repositoryPath: "/router", steps }),
  ).resolves.toBeUndefined();
  expect(run).toHaveBeenCalledWith("npm", ["run", "reload"], {
    cwd: "/router",
    timeout: 15 * 60_000,
    maxBuffer: 1024 * 1024,
  });
  expect(steps).toEqual([{ name: "reload previous configuration", status: "passed" }]);
});

test("replays catalog actions", async () => {
  const run = jest.fn().mockResolvedValue({});
  const steps = [];
  await expect(
    replayPreviousConfiguration({
      run,
      repositoryPath: "/router",
      steps,
      catalogActions: [{ operation: "restart", unit: "frr.service" }],
    }),
  ).resolves.toBeUndefined();
  expect(run).toHaveBeenCalledWith(
    "systemctl",
    ["restart", "frr.service"],
    expect.objectContaining({ cwd: "/router" }),
  );
  expect(steps.at(-1)).toEqual({ name: "restore restart frr.service", status: "passed" });
});

test.each([
  [undefined, "reload denied", "reload previous configuration"],
  [
    [{ operation: "reload", unit: "named.service" }],
    "systemd unavailable",
    "restore catalog actions",
  ],
  [undefined, "non-Error failure", "reload previous configuration"],
])("reports a failed configuration replay", async (catalogActions, message, stepName) => {
  const steps = [];
  const failure = message === "non-Error failure" ? message : new Error(message);
  const run = jest.fn().mockRejectedValue(failure);
  await expect(
    replayPreviousConfiguration({ run, repositoryPath: "/router", steps, catalogActions }),
  ).resolves.toBe("Previous commit restored, but its reload failed.");
  expect(steps.at(-1)).toMatchObject({ name: stepName, status: "failed" });
});
