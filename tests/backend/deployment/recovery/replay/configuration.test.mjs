import { expect, jest, test } from "@jest/globals";
import replayConfiguration from "../../../../../src/backend/deployment/recovery/replay/configuration.mjs";

test("replays the legacy reload when catalog actions are absent", async () => {
  const run = jest.fn().mockResolvedValue({});
  const steps = [];
  await replayConfiguration({ run, repositoryPath: "/router", steps });
  expect(run).toHaveBeenCalledWith("npm", ["run", "reload"], {
    cwd: "/router",
    timeout: 15 * 60_000,
    maxBuffer: 1024 * 1024,
  });
  expect(steps).toEqual([{ name: "reload previous configuration", status: "passed" }]);
});

test("replays catalog actions through the shared runner", async () => {
  const run = jest.fn().mockResolvedValue({});
  const steps = [];
  await replayConfiguration({
    run,
    repositoryPath: "/router",
    steps,
    catalogActions: [{ operation: "restart", unit: "frr.service" }],
  });
  expect(run).toHaveBeenCalledWith(
    "systemctl",
    ["restart", "frr.service"],
    expect.objectContaining({ cwd: "/router" }),
  );
});
test("preserves catalog actions with no changes", async () => {
  const run = jest.fn();
  await replayConfiguration({ run, repositoryPath: "/router", steps: [], catalogActions: [] });
  expect(run).not.toHaveBeenCalled();
});
