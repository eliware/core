import { expect, jest, test } from "@jest/globals";
import createHealthEvents from "../../../src/backend/health/events.mjs";

const unit = { name: "frr.service", status: "healthy", checkedAt: null };
const event = {
  name: "frr.service",
  event: "failed",
  status: "unhealthy",
  state: "failed (Result: exit-code)",
  checkedAt: "2026-11-19T12:00:00.000Z",
};

function setup(initial = [unit], options = {}) {
  let checks = initial;
  const setChecks = jest.fn((next) => {
    checks = next;
  });
  const notify = jest.fn();
  const recorder = createHealthEvents({
    getChecks: () => checks,
    setChecks,
    getActiveCheck: () => undefined,
    isStopped: () => false,
    notify,
    ...options,
  });
  return { recorder, getChecks: () => checks, setChecks, notify };
}

test("ignores events for units outside the configured list", async () => {
  const state = setup();
  await expect(state.recorder({ ...event, name: "missing.service" })).resolves.toBeUndefined();
  expect(state.setChecks).not.toHaveBeenCalled();
});

test("updates unit state and notifies once for a continuing failure", async () => {
  const other = { name: "named.service", status: "healthy", checkedAt: null };
  const state = setup([unit, other]);
  const result = await state.recorder(event);
  expect(result).toMatchObject({ status: "unhealthy", state: event.state });
  expect(state.getChecks()).toEqual([result, other]);
  expect(state.notify).toHaveBeenCalledWith({ ...event, result });
  await state.recorder(event);
  expect(state.notify).toHaveBeenCalledTimes(1);
});

test("notifies when an unhealthy unit restarts", async () => {
  const state = setup([{ ...unit, status: "unhealthy" }]);
  await state.recorder({ ...event, event: "restarted", status: "healthy" });
  expect(state.notify).toHaveBeenCalledTimes(1);
});

test("keeps an unhealthy state when a started event has unknown live state", async () => {
  const state = setup([{ ...unit, status: "unhealthy" }]);
  const started = await state.recorder({ ...event, event: "started", status: "unknown" });
  expect(started.status).toBe("unhealthy");
  await state.recorder({ ...event, event: "failed" });
  expect(state.notify).not.toHaveBeenCalled();
});

test("waits for an active health check before applying an event", async () => {
  let finish;
  const activeCheck = new Promise((resolve) => {
    finish = resolve;
  });
  const state = setup([unit], { getActiveCheck: () => activeCheck });
  let completed = false;
  const recorded = state.recorder(event).then(() => {
    completed = true;
  });
  expect(completed).toBe(false);
  finish();
  await recorded;
  expect(completed).toBe(true);
  expect(state.getChecks()[0].status).toBe("unhealthy");
});

test("ignores notifications after shutdown and notification failures", async () => {
  const stopped = setup([unit], { isStopped: () => true });
  await stopped.recorder(event);
  expect(stopped.notify).not.toHaveBeenCalled();

  const offline = setup([unit], { notify: jest.fn().mockRejectedValue(new Error("offline")) });
  await expect(offline.recorder(event)).resolves.toMatchObject({ status: "unhealthy" });
  expect(offline.getChecks()[0].status).toBe("unhealthy");
});
