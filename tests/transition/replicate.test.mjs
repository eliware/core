import { test, expect } from "@jest/globals";
import replicate from "../../src/transition/replicate.mjs";
import fixture from "../../test-fixtures/replication.mjs";
function setup(settings = {}) {
  const { io, run } = fixture({ openSync: () => 3, closeSync() {} }, settings);
  const calls = [],
    metrics = {};
  const active = settings.active ?? true;
  const command = (file, ...args) => {
    calls.push(args.at(-1));
    if (args.includes("runtime")) throw new Error();
    return settings.stats ?? run(args);
  };
  const execute = (options = {}) =>
    replicate({
      command,
      io,
      metrics,
      active,
      changed: true,
      owns: () => active,
      now: () => 1000,
      ...options,
    });
  return { calls, metrics, execute, io };
}
test("commits before flushing and reports aggregate measurements", () => {
  const s = setup();
  s.execute();
  expect(s.calls).toEqual(["conntrackd.service", "-s", "-c", "-f", "-R", "-B", "queue"]);
  expect(s.metrics).toMatchObject({
    committed: 3,
    commitMs: 0.3,
    cacheErrors: 1,
    transportErrors: 1,
    lost: 2,
    queueOverruns: 3,
    utilization: 0.1,
    syncAgeMs: null,
    ready: false,
  });
  const previous = { ...s.metrics, received: 5, sampledAt: 500 };
  s.execute({ changed: false, previous });
  expect(s.metrics).toMatchObject({ ready: true, syncAgeMs: 500 });
  s.execute({ changed: false, previous: { ...s.metrics }, now: () => 40000 });
  expect(s.metrics.ready).toBe(false);
  s.execute({ changed: false, previous: { ...previous, lost: 1 } });
  expect(s.metrics.ready).toBe(false);
});
test("requests synchronization on standby", () => {
  const s = setup({ active: false });
  s.execute();
  expect(s.calls).toEqual(["conntrackd.service", "-s", "-t", "-n", "queue"]);
  expect(s.metrics.transfer).toBe("requested");
});
test("preserves the cache without complete commit proof", () => {
  const ok = "Committed 3 new entries\ncommit has taken 0.001 seconds";
  for (const log of [
    "",
    "x".repeat(65537),
    "missing",
    "Committed 3 new entries",
    ok + "\n1 entries can't be committed",
    ok.replace("3", "2"),
  ]) {
    const s = setup({ log });
    expect(() => s.execute()).toThrow();
    expect(s.calls).not.toContain("-f");
    expect(s.metrics.transfer).toBe("incomplete");
  }
  const s = setup();
  s.io.readSync = () => 0;
  expect(() => s.execute()).toThrow();
});
test("rejects invalid observations and changes in ownership", () => {
  expect(() => setup().execute({ owns: () => false })).toThrow();
  for (const opts of [{ stats: "" }, { stats: "current active connections: 0" }, { limit: "0" }])
    expect(() => setup(opts).execute()).toThrow();
});
