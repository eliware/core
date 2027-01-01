import { expect, jest, test } from "@jest/globals";
import { fixture } from "../../../test-fixtures/manifest.mjs";
const host = fixture();
jest.unstable_mockModule("node:fs", () => ({ ...host.fs, existsSync: () => false }));
jest.unstable_mockModule("node:os", () => ({ ...jest.requireActual("node:os"), ...host.os }));
const { default: cli } = await import("../../../src/cli.mjs");
const { default: prepare } = await import("../../../src/backend/deployment/prepare-deployment.mjs");

test("shares the local plan with bootstrap and rejects invalid arguments", async () => {
  const write = jest.fn();
  const options = {
    write,
    cwd: "/lab",
    systemCommand: async () => ({ stdout: "ActiveState=active" }),
  };
  expect(await cli(["bootstrap", "plan"], options)).toBe(0);
  expect(await cli(["manifest", "plan"], options)).toBe(0);
  expect(write.mock.calls[0]).toEqual(write.mock.calls[1]);
  expect(await cli(["manifest", "validate"], options)).toBe(0);
  expect(await cli(["bootstrap", "apply"], options)).toBe(2);
  expect(await cli(["manifest"], options)).toBe(2);
  expect(
    await cli(["manifest", "plan"], {
      ...options,
      systemCommand: async () => {
        throw Error("secret");
      },
    }),
  ).toBe(1);
  expect(JSON.stringify(write.mock.calls)).not.toContain("secret");
});
test("inspects signed updates before dependency installation", async () => {
  const run = async (_, args) => ({
    stdout: args[0] === "branch" ? "main" : args[0] === "rev-parse" ? "a".repeat(40) : "",
  });
  const options = {
    run,
    repositoryPath: "/lab",
    branch: "main",
    revision: "a".repeat(40),
    steps: [],
    state: {},
    runStep: jest.fn(),
    verifyCleanWorktree: jest.fn(),
    readVersion: jest.fn(),
    loadCatalog: () => null,
  };
  await prepare(options);
  expect(options.steps[0].name).toBe("inspect router manifest");
  const path = "/lab/core-manifest.yaml";
  const before = host.files.get(path);
  host.files.set(path, "version: 999");
  try {
    await expect(prepare(options)).rejects.toThrow("Router manifest validation");
  } finally {
    host.files.set(path, before);
  }
});
