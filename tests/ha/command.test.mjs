import { expect, test, jest } from "@jest/globals";
import pair from "../../test-fixtures/ha.mjs";
import ha from "../../src/ha/command.mjs";
test("uses only a fixed peer status reader and local root actions", async () => {
  const s = pair(),
    config = { peer: "lab-b" };
  const run = jest.fn(async () => ({ stdout: JSON.stringify({ ...s.peer, time: 1000 }) }));
  const options = {
    uid: 0,
    now: () => 1000,
    write: jest.fn(),
    check: jest.fn(),
    io: s.fs,
    load: () => config,
    inspect: async () => s.local,
    run,
    lock: jest.fn(),
    wait: async () => {},
  };
  const call = (...args) => ha(args, options);
  expect(await call("maintenance", "bad")).toBe(2);
  expect(await call("status")).toBe(0);
  expect(await call("history")).toBe(0);
  expect(run).not.toHaveBeenCalled();
  expect(await call("check")).toBe(0);
  expect(run.mock.calls[0][1].slice(-2)).toEqual([
    "root@lab-b",
    "/eliware/lab-b/node_modules/.bin/core-cli ha status",
  ]);
  expect(await call("maintenance", "enter")).toBe(1);
  expect(await call("maintenance", "exit")).toBe(0);
  config.peer = null;
  expect(await call("check")).toBe(1);
  options.uid = 5;
  expect(await call("history")).toBe(1);
});
