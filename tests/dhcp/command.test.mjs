import { expect, jest, test } from "@jest/globals";
import dhcp from "../../src/dhcp/command.mjs";
const vip = "198.51.100.6";
const row = "UNCONN 0 0 " + vip + ':67 0.0.0.0:* users:(("kea-dhcp4",pid=42,fd=7))';
function setup(options = {}) {
  let pid = options.pid ?? "0";
  let sockets = options.sockets ?? "";
  const actions = [];
  const check = jest.fn();
  const write = jest.fn();
  const wait = jest.fn();
  const run = async (file, args) => {
    if (file.endsWith("/ip"))
      return {
        stdout: JSON.stringify([
          {
            flags: ["UP"],
            addr_info: options.owner === false ? [] : [{ local: "198.51.100.5" }, { local: vip }],
          },
        ]),
      };
    if (file.endsWith("/ss")) return { stdout: sockets };
    if (args[0] === "show") return { stdout: pid };
    actions.push(args);
    if (options.error) throw new Error("start-limit-hit");
    if (args[0] === "start") {
      pid = "42";
      if (!options.missing) sockets = row;
    } else {
      pid = "0";
      sockets = "";
    }
    return { stdout: "" };
  };
  const call = (mode = "reconcile") =>
    dhcp([mode, "wan", vip], { uid: 0, run, check, wait, write, ...options });
  return { call, actions, check, wait, write };
}
test("combines repeated events and verifies the service socket", async () => {
  const { call, actions, write, check } = setup();
  expect(await call("check")).toBe(1);
  expect(actions).toEqual([]);
  expect(await call()).toBe(0);
  expect(await call()).toBe(0);
  expect(await call("check")).toBe(0);
  expect(actions).toEqual([["start", "kea-dhcp4-wan.service"]]);
  expect(write).toHaveBeenCalledTimes(2);
  expect(check).toHaveBeenCalledTimes(1);
});
test("stops only the reservation service after address loss", async () => {
  const { call, actions } = setup({ owner: false, pid: "42", sockets: row });
  expect(await call()).toBe(0);
  expect(await call()).toBe(0);
  expect(actions).toEqual([["stop", "kea-dhcp4-wan.service"]]);
});
test.each([
  { pid: "fake" },
  { uid: 1 },
  { pid: "42", sockets: row.replace("42", "420") },
  { sockets: row },
  { owner: false, sockets: row },
  { pid: "42", sockets: row + "\n" + row },
])("rejects unsafe state %j", async (options) => {
  const { call, actions } = setup(options);
  expect(await call()).toBe(1);
  expect(actions).toEqual([]);
});
test.each([
  [true, 1],
  [false, 6],
])("bounds service failure and missing socket checks %s", async (error, count) => {
  const { call, actions, wait } = setup({ error, missing: true });
  expect(await call()).toBe(1);
  expect(actions).toHaveLength(1);
  expect(wait).toHaveBeenCalledTimes(count);
});
test("checks ownership again before a change", async () => {
  const options = {};
  options.check = () => {
    options.owner = false;
  };
  const { call, actions } = setup(options);
  expect(await call()).toBe(1);
  expect(actions).toEqual([]);
});
test.each([
  ["reload", "wan", vip],
  ["check", "-x", vip],
  ["check", "wan", "invalid"],
])("rejects invalid input %s %s %s", async (...args) => {
  expect(await dhcp(args, { write: jest.fn() })).toBe(2);
});
