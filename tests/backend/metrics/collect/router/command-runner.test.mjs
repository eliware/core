import { expect, jest, test } from "@jest/globals";

const execFile = jest.fn((command, args, options, callback) => callback(null, { stdout: "{}" }));
jest.unstable_mockModule("node:child_process", () => ({
  execFile,
  spawnSync: jest.fn(() => ({ status: 3 })),
}));
const { default: getRouterCommandRunner } =
  await import("../../../../../src/backend/metrics/collect/router/command-runner.mjs");

test("provides the default command runner and timeout", async () => {
  const { run, timeoutMs } = getRouterCommandRunner();
  await expect(run("ip", ["-j"], { timeout: timeoutMs })).resolves.toEqual({ stdout: "{}" });
  expect(timeoutMs).toBe(10_000);
  expect(execFile).toHaveBeenCalledWith("ip", ["-j"], { timeout: 10_000 }, expect.any(Function));
});

test("preserves injected runner and timeout", () => {
  const injected = jest.fn();
  expect(getRouterCommandRunner({ run: injected, timeoutMs: 25 })).toEqual({
    run: injected,
    timeoutMs: 25,
  });
});
