import { expect, jest, test } from "@jest/globals";
import replayPreviousConfiguration from "../../../../../src/backend/deployment/recovery/replay/actions.mjs";

test("replays the legacy reload script", async () => {
  const run = jest.fn().mockResolvedValue({});
  const steps = [];
  await replayPreviousConfiguration({ run, repositoryPath: "/router", steps });
  expect(run).toHaveBeenCalledWith(
    "npm",
    ["run", "reload"],
    expect.objectContaining({ cwd: "/router" }),
  );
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
