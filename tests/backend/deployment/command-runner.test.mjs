import { expect, jest, test } from "@jest/globals";

const commit = "b".repeat(40);
const enforce = jest.fn();
const real = jest.fn((path) => path);
jest.unstable_mockModule("../../../src/backend/enforcing.mjs", () => ({ default: enforce }));
jest.unstable_mockModule("node:fs", () => ({
  ...jest.requireActual("node:fs"),
  realpathSync: real,
  lstatSync: (path) =>
    path.endsWith("/.git")
      ? { isDirectory: () => true }
      : jest.requireActual("node:fs").lstatSync(path),
}));
const execFile = jest.fn((command, args, options, callback) => {
  const stdout =
    command === "git" && args[0] === "branch"
      ? "main\n"
      : command === "git" && args[0] === "rev-parse"
        ? `${"b".repeat(40)}\n`
        : "";
  callback(null, { stdout }, { stderr: "" });
});
jest.unstable_mockModule("node:child_process", () => ({
  execFileSync: jest.fn(),
  execFile,
  spawnSync: jest.fn(() => ({ status: 3 })),
}));
const { default: runDeploymentCommand } =
  await import("../../../src/backend/deployment/command-runner.mjs");
const { default: createDeploymentManager } = await import("../../../src/backend/deployment.mjs");

test("returns command output", async () => {
  await expect(runDeploymentCommand("git", ["status"], { cwd: "/router" })).resolves.toMatchObject({
    stdout: "",
  });
  expect(execFile).toHaveBeenCalledWith(
    "git",
    ["status"],
    { cwd: "/router" },
    expect.any(Function),
  );
});

test("uses the default command runner and clock in the deployment manager", async () => {
  jest.useFakeTimers({ now: new Date("2026-11-18T12:00:00.000Z") });
  try {
    const manager = createDeploymentManager({
      repositoryPath: "/router/core1",
      acquireLock: () => () => {},
      readVersion: jest.fn().mockResolvedValue(null),
    });
    manager.start("default-delivery", { after: commit });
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
      ["fetch", "origin", "refs/heads/main"],
      expect.objectContaining({ cwd: "/router/core1" }),
      expect.any(Function),
    );
  } finally {
    jest.useRealTimers();
  }
});

test("rejects a linked checkout before fetching", () => {
  real.mockReturnValueOnce("/other");
  expect(() => runDeploymentCommand("git", ["fetch"], { cwd: "/router" })).toThrow("absolute");
  expect(enforce).toHaveBeenCalledWith("deploy");
});
