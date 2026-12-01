import { expect, jest, test } from "@jest/globals";

const execFile = jest.fn((command, args, options, callback) => {
  const stdout =
    command === "git" && args[0] === "branch"
      ? "main\n"
      : command === "git" && args[0] === "rev-parse"
        ? `${"b".repeat(40)}\n`
        : "";
  callback(null, { stdout }, { stderr: "" });
});
jest.unstable_mockModule("node:child_process", () => ({ execFile }));
const { default: runDeploymentCommand } =
  await import("../../../src/backend/deployment/command-runner.mjs");
const { default: createDeploymentManager } = await import("../../../src/backend/deployment.mjs");

test("hides the command window and returns the command output", async () => {
  await expect(runDeploymentCommand("git", ["status"], { cwd: "/router" })).resolves.toMatchObject({
    stdout: "",
  });
  expect(execFile).toHaveBeenCalledWith(
    "git",
    ["status"],
    { cwd: "/router", windowsHide: true },
    expect.any(Function),
  );
});

test("uses default configuration when no options are provided", () => {
  jest.useFakeTimers({ now: new Date("2026-11-18T12:00:00.000Z") });
  try {
    expect(createDeploymentManager(undefined).start("unconfigured").status).toBe("unconfigured");
  } finally {
    jest.useRealTimers();
  }
});

test("uses the default command runner and clock in the deployment manager", async () => {
  jest.useFakeTimers({ now: new Date("2026-11-18T12:00:00.000Z") });
  try {
    const manager = createDeploymentManager({
      repositoryPath: "/router/core1",
      readVersion: jest.fn().mockResolvedValue(null),
    });
    manager.start("default-delivery");
    for (
      let attempt = 0;
      attempt < 1000 && manager.getStatus().status !== "succeeded";
      attempt += 1
    )
      await Promise.resolve();
    expect(manager.getStatus().status).toBe("succeeded");
    expect(manager.getStatus().startedAt).toBe("2026-11-18T12:00:00.000Z");
    expect(execFile).toHaveBeenCalledWith(
      "git",
      ["pull", "--ff-only", "--", "origin", "main"],
      expect.objectContaining({ cwd: "/router/core1", windowsHide: true }),
      expect.any(Function),
    );
  } finally {
    jest.useRealTimers();
  }
});

test("uses the default Core version reader", async () => {
  const manager = createDeploymentManager({
    repositoryPath: "/missing-router-core",
    run: async (_command, args) => ({
      stdout:
        args[0] === "branch" ? "main\n" : args[0] === "rev-parse" ? `${"c".repeat(40)}\n` : "",
    }),
    acquireLock: () => () => {},
    now: () => new Date("2026-11-18T12:00:00.000Z"),
  });
  manager.start("default-version-reader");
  for (let attempt = 0; attempt < 1000 && manager.getStatus().status !== "succeeded"; attempt += 1)
    await new Promise((resolve) => setImmediate(resolve));
  expect(manager.getStatus().status).toBe("succeeded");
});
