import { expect, jest, test } from "@jest/globals";

const defaultRun = jest.fn().mockResolvedValue({ stdout: "[]" });
const getCommandRunner = jest.fn(({ run = defaultRun, timeoutMs = 10_000 } = {}) => ({
  run,
  timeoutMs,
}));
jest.unstable_mockModule(
  "../../../../src/backend/metrics/collect/router/command-runner.mjs",
  () => ({
    default: getCommandRunner,
  }),
);
const { default: collectRouterMetric } =
  await import("../../../../src/backend/metrics/collect/router.mjs");

test("passes the configured timeout to router command collection", async () => {
  const run = jest.fn().mockResolvedValue({ stdout: "[]" });
  await expect(
    collectRouterMetric({ type: "routes" }, { run, timeoutMs: 2500 }),
  ).resolves.toMatchObject({
    routes: [],
  });
  expect(run).toHaveBeenCalledWith("ip", ["-j", "route", "show", "table", "all"], {
    timeout: 2500,
  });
});

test("uses the command runner defaults when dependencies are omitted", async () => {
  await expect(collectRouterMetric({ type: "routes" })).resolves.toMatchObject({ routes: [] });
  expect(getCommandRunner).toHaveBeenCalledWith({});
  expect(defaultRun).toHaveBeenCalledWith("ip", ["-j", "route", "show", "table", "all"], {
    timeout: 10_000,
  });
});
