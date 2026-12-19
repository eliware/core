import { expect, jest, test } from "@jest/globals";
import { basename } from "node:path";
import scheduleCoreRestart from "../../../src/backend/deployment/schedule-restart.mjs";

test("starts a detached systemd worker with restart recovery context", async () => {
  const run = jest.fn().mockResolvedValue({ stdout: "" });
  const status = { status: "running", steps: [] };
  await scheduleCoreRestart({
    run,
    runId: "123456",
    repositoryPath: "/eliware/router",
    previousCommit: "a".repeat(40),
    catalogActions: [],
    status,
    serviceUnit: "core.service",
    port: 9300,
  });
  const [command, args] = run.mock.calls[0];
  expect(command).toBe("systemd-run");
  expect(args).toEqual(
    expect.arrayContaining([
      "--unit=eliware-core-restart-123456",
      expect.stringContaining("core-restart-worker.mjs"),
    ]),
  );
  expect(basename(args.at(-2))).toBe("core-restart-worker.mjs");
  const payload = JSON.parse(Buffer.from(args.at(-1), "base64url").toString("utf8"));
  expect(payload).toMatchObject({
    repositoryPath: "/eliware/router",
    serviceUnit: "core.service",
    port: 9300,
    status,
  });
});

test.each([
  ["ExecMainStartTimestampMonotonic=123\nActiveState=active", "started"],
  ["LoadState=not-found\nExecMainStartTimestampMonotonic=0", "rejected"],
  ["ActiveState=failed\nExecMainStartTimestampMonotonic=0", "rejected"],
  ["", "unknown"],
])("checks worker ownership after a launch error with %s", async (stdout, outcome) => {
  const launchError = new Error("launch timed out");
  const run = jest.fn(async (command) => {
    if (command === "systemd-run") throw launchError;
    return { stdout };
  });
  const attempt = scheduleCoreRestart({ run, runId: "123", repositoryPath: "/router" });
  if (outcome === "started") await expect(attempt).resolves.toBeUndefined();
  else if (outcome === "rejected") await expect(attempt).rejects.toBe(launchError);
  else await expect(attempt).rejects.toMatchObject({ handoffUnknown: true });
  expect(run).toHaveBeenCalledTimes(2);
});

test("accepts a completed worker even after systemd collects its unit", async () => {
  const run = jest.fn(async (command) => {
    if (command === "systemd-run") throw new Error("launch timeout");
    throw Object.assign(new Error("unit missing"), { stdout: "LoadState=not-found\n" });
  });
  await expect(
    scheduleCoreRestart({
      run,
      runId: "123",
      repositoryPath: "/router",
      readStatus: () => ({ runId: "123", status: "succeeded" }),
    }),
  ).resolves.toBeUndefined();
});
