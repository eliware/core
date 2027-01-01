import { test, expect, jest } from "@jest/globals";
import report from "../../../src/backend/availability/report.mjs";
import fixture from "../../../test-fixtures/credentials.mjs";
test("marks old work stale unless the restart worker remains active", async () => {
  let time = 100;
  const inspect = jest.fn(() => ({ state: "unknown" }));
  const active = jest
    .fn()
    .mockReturnValueOnce(false)
    .mockReturnValueOnce(true)
    .mockImplementation(() => {
      throw new Error();
    });
  const read = report("/lab", { io: fixture().fs, now: () => time, inspect, active });
  const get = (status = "running") =>
    read({
      deployment: { status, startedAt: new Date(0).toISOString() },
      health: { units: [] },
      metrics: { components: [] },
    });
  expect((await get()).deployment.status).toBe("stale");
  expect((await get()).deployment.status).toBe("running");
  expect((await get()).deployment.status).toBe("unknown");
  await get("idle");
  await get("idle");
  time += 10000;
  await get("idle");
  expect(inspect).toHaveBeenCalledTimes(5);
});

test("creates the web report with standard dependencies", () =>
  expect(typeof report("/lab")).toBe("function"));

test("keeps a deployment from the current process active", async () => {
  const read = report("/lab", { io: fixture().fs, now: () => 100, inspect: () => ({}) });
  const snapshot = await read({
    health: { units: [] },
    metrics: { components: [] },
    deployment: { status: "running", startedAt: new Date(110).toISOString() },
  });
  expect(snapshot.deployment.status).toBe("running");
});
