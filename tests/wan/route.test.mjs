import { expect, test, jest } from "@jest/globals";
import route from "../../src/wan/route.mjs";
import register from "../../src/backend/audit-output.mjs";
const current = {
  dst: "default",
  dev: "wan0",
  protocol: "static",
  gateway: "192.0.2.1",
  metric: 10,
  flags: ["onlink"],
};
function setup(initial = [], settings = {}) {
  let routes = initial;
  const changes = [];
  const run = jest.fn(async (file, args) => {
    let stdout;
    if (args[1] === "GENERAL.CON-UUID") stdout = settings.uuid ?? "a".repeat(36);
    else if (args[1] === "ipv4.routes")
      stdout = settings.profile ?? "0.0.0.0/0 192.0.2.1 10 onlink=true";
    else if (args[1] === "link")
      stdout = JSON.stringify([{ flags: settings.flags ?? ["LOWER_UP", "UP"] }]);
    else if (args[0] === "-j") {
      stdout = JSON.stringify(routes);
      if (settings.race) routes = [current];
    } else {
      changes.push(args);
      stdout = "";
      if (!settings.failed) routes = [current];
    }
    return { stdout };
  });
  const load = () => ({
    device: "wan0",
    gateway: current.gateway,
    metric: 10,
    repairMissing: true,
    repairFrom: ["192.0.2.4"],
  });
  const check = jest.fn();
  const write = jest.fn();
  const call = (mode) => route([mode], { load, run, write, uid: 0, check, ...settings });
  return { call, check, write, changes };
}
test("keeps healthy repairs silent and check mode read-only", async () => {
  const state = setup([current]);
  expect(await state.call("repair")).toBe(0);
  expect(state.write).not.toHaveBeenCalled();
  expect(await state.call("check")).toBe(0);
  expect(state.changes).toEqual([]);
  const missing = setup();
  expect(await missing.call("check")).toBe(1);
  expect(missing.changes).toEqual([]);
  expect(await route([], { write: jest.fn() })).toBe(2);
});
test("checks the route before and after one authorized correction", async () => {
  const log = jest.fn();
  const stop = register(log);
  try {
    for (const [initial, action] of [
      [[], "add"],
      [[{ ...current, gateway: "192.0.2.4" }], "change"],
    ]) {
      const state = setup(initial);
      expect(await state.call("repair")).toBe(0);
      expect(await state.call("repair")).toBe(0);
      expect(state.check).toHaveBeenCalledTimes(1);
      expect(state.changes).toEqual([
        [
          "-4",
          "route",
          action,
          "default",
          "via",
          "192.0.2.1",
          "dev",
          "wan0",
          "proto",
          "static",
          "metric",
          "10",
          "onlink",
        ],
      ]);
    }
    expect(log).toHaveBeenCalledTimes(2);
  } finally {
    stop();
  }
});
test("rejects unapproved drift, profile changes, races and unsafe operations", async () => {
  const conflict = setup([{ ...current, dev: "wg0" }]);
  expect(await conflict.call("repair")).toBe(1);
  expect(conflict.changes).toEqual([]);
  for (const settings of [
    { race: true },
    { uid: 1 },
    {
      check: () => {
        throw new Error();
      },
    },
    { profile: "other" },
    { uuid: "" },
    { flags: ["UP"] },
  ]) {
    const state = setup([], settings);
    expect(await state.call("repair")).toBe(1);
    expect(state.changes).toEqual([]);
  }
  expect(await setup([], { failed: true }).call("repair")).toBe(1);
  expect(await setup([], { uuid: "" }).call("check")).toBe(1);
});
