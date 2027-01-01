import { expect, jest, test } from "@jest/globals";
import transition from "../../src/transition/command.mjs";
import setup from "../../test-fixtures/transition-host.mjs";
test("rejects input, privilege failures, unsupported state and lock timeouts", async () => {
  const write = jest.fn();
  for (const args of [
    ["edge", "master"],
    ["edge", "master", "x"],
    ["edge", "execute"],
    ["../", "recover"],
  ])
    expect(await transition(args, { write })).toBe(2);
  const s = setup();
  s.options.uid = 1000;
  expect(await s.call("recover")).toBe(1);
  s.options.uid = 0;
  s.options.check = () => {
    throw new Error("private");
  };
  expect(await s.call("recover")).toBe(1);
  s.options.check = jest.fn();
  s.records.set("/run/core-transition-edge.json", '{"version":2}');
  expect(await s.call("recover")).toBe(1);
  s.options.exec = () => {
    throw new Error("private");
  };
  expect(await s.call("recover")).toBe(1);
  expect(JSON.stringify(s.events)).not.toContain("private");
});
test("handles rapid changes, shutdown, maintenance and partial membership", async () => {
  const s = setup();
  expect(await s.call("maintenance")).toBe(1);
  s.count = 0;
  expect(await s.call("master", -9)).toBe(0);
  for (const [cause, delta, state] of [
    ["backup", -8, "standby"],
    ["fault", -7, "fault"],
    ["stop", -6, "fault"],
    ["maintenance", undefined, "maintenance"],
    ["recover", undefined, "maintenance"],
    ["resume", undefined, "standby"],
  ]) {
    expect(await s.call(cause, delta)).toBe(0);
    expect(s.state().state).toBe(state);
  }
  s.count = 1;
  expect(await s.call("recover")).toBe(1);
  expect(s.state().state).toBe("degraded");
  s.count = 2;
  expect(await s.call("recover")).toBe(0);
  s.count = 0;
  expect(await s.call("recover")).toBe(0);
});
test("reconstructs interrupted work and verifies ownership before and after repair", async () => {
  const s = setup();
  s.inactive = true;
  expect(await s.call("recover")).toBe(1);
  s.inactive = false;
  s.records.set("/run/core-transition-edge.json", '{"version":1,"active":true,"pending":true}');
  s.options.repair = async () => 1;
  expect(await s.call("recover")).toBe(1);
  expect(s.calls.flat()).toContain("-c");
  s.options.repair = async () => {
    s.count = 0;
    return 0;
  };
  expect(await s.call("recover")).toBe(1);
  expect(s.calls.flat()).toContain("-t");
  s.count = 2;
  s.options.wan = () => ({ device: "bad" });
  expect(await s.call("recover", undefined, "second")).toBe(1);
  s.options.wan = () => {
    s.count = 0;
    return { device: "eth1" };
  };
  expect(await s.call("recover", undefined, "second")).toBe(1);
});
test("continues after an independent failure", async () => {
  const s = setup();
  const run = s.options.exec;
  s.options.exec = (file, ...args) => {
    if (file.endsWith("conntrackd")) {
      expect(s.events.at(-1)).toMatchObject({ operation: "tunnel", result: "verified" });
      throw new Error("timeout");
    }
    return run(file, ...args);
  };
  expect(await s.call("recover")).toBe(1);
  expect(s.events).toContainEqual(
    expect.objectContaining({ operation: "tunnel", result: "verified" }),
  );
  expect(s.state().replication).toEqual({ ready: false, transfer: "incomplete" });
  expect(s.state().retry).toBe(true);
  expect(s.events.findIndex((e) => e.operation === "tunnel")).toBeLessThan(
    s.events.findIndex((e) => e.operation === "conntrack"),
  );
  expect(s.calls.some((args) => args.includes("wg-quick@wg0.service"))).toBe(true);
  s.policy.groups[1].members = [["lan", "192.0.2.9"]];
  s.policy.groups.shift();
  s.save();
  expect(await s.call("recover", undefined, "second")).toBe(0);
});

test("ignores late notifications and reports unavailable history without blocking a transition", async () => {
  const s = setup();
  expect(await s.call("master", -31000)).toBe(0);
  s.records.set("/etc/eliware/core/events-edge.json", "invalid");
  expect(await s.call("master", 0)).toBe(0);
  expect(s.events.at(-1)).toMatchObject({ operation: "history", result: "failed" });
});
