import { expect, jest, test } from "@jest/globals";
import routing from "../../src/routing/command.mjs";
import setup from "../../test-fixtures/routing.mjs";
function router() {
  const s = setup();
  const options = {
    uid: 0,
    check: jest.fn(),
    write: jest.fn(),
    exec: s.exec,
    load: () => s.config,
    io: s.fs,
    now: s.now,
  };
  const call = (mode = "reconcile") => routing([mode], options);
  return Object.assign(s, { call, options });
}
test("suppresses a brief failure and withdraws on sustained loss", () => {
  const s = router();
  expect(s.call("check")).toBe(1);
  expect(s.records.has("/run/core-routing-edge.json")).toBe(false);
  expect(s.call()).toBe(1);
  s.time += 1200;
  expect(s.call()).toBe(0);
  expect(s.enabled).toBe(true);
  expect(s.call()).toBe(0);
  s.blocked = true;
  expect(s.call()).toBe(1);
  expect(s.enabled).toBe(true);
  s.blocked = false;
  expect(s.call()).toBe(0);
  s.blocked = true;
  s.call();
  s.time += 1500;
  s.call();
  expect(s.enabled).toBe(false);
  s.call();
  s.blocked = false;
  s.call();
  s.time += 1500;
  expect(s.call()).toBe(0);
  s.backup = true;
  s.out = { dev: "eth0", gateway: s.address };
  expect(s.call()).toBe(0);
  expect(s.enabled).toBe(false);
  expect(JSON.stringify(s.options.write.mock.calls)).not.toContain(s.address);
});
test("keeps working peers independent and reports missing telemetry", () => {
  const s = router();
  s.enabled = true;
  s.down = true;
  expect(s.call()).toBe(1);
  expect(s.enabled).toBe(true);
  s.down = false;
  s.options.exec = (file, args) => {
    if (args.at(-1).includes("summary")) throw new Error();
    return s.exec(file, args);
  };
  expect(s.call()).toBe(1);
  s.backup = true;
  s.config.via = null;
  s.options.exec = s.exec;
  expect(s.call()).toBe(0);
});
test("denies unapproved commands and ownership loss on recheck", () => {
  const s = router();
  expect(s.call("other")).toBe(2);
  s.options.uid = 1;
  expect(s.call()).toBe(1);
  s.options.uid = 0;
  s.call();
  s.time += 1500;
  s.options.exec = (file, args) => {
    if (file.endsWith("systemctl")) s.blocked = true;
    return s.exec(file, args);
  };
  expect(s.call()).toBe(1);
  expect(s.enabled).toBe(false);
  s.options.exec = () => {
    throw new Error();
  };
  expect(s.call()).toBe(1);
});
test("withdraws on shutdown and requires fresh readiness samples", () => {
  const s = router();
  s.call();
  s.time += 1500;
  expect(s.call()).toBe(0);
  expect(s.call("withdraw")).toBe(0);
  expect(s.enabled).toBe(false);
  expect(s.call("withdraw")).toBe(0);
  expect(s.call()).toBe(1);
  expect(s.enabled).toBe(false);
});
