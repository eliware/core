import { expect, test } from "@jest/globals";
import setup from "../../test-fixtures/transition-host.mjs";
test("ignores stale, duplicate and conflicting events and isolates independent groups", async () => {
  const s = setup();
  for (const delta of [-31000, 1001]) expect(await s.call("address", delta)).toBe(0);
  expect(await s.call("master", -10)).toBe(0);
  expect(s.state().state).toBe("active");
  const count = s.calls.length;
  for (const [cause, time] of [
    ["master", -9],
    ["backup", -11],
    ["fault", -8],
  ])
    expect(await s.call(cause, time)).toBe(0);
  expect(s.calls.slice(count).flat()).not.toContain("-c");
  expect(await s.call("address", 0, "second")).toBe(0);
  expect(s.state().stamp).toBe(s.options.now() - 9);
  expect(JSON.stringify(s.events)).not.toContain("198.51");
});
test("detects an address reversal while withdrawing a tunnel", async () => {
  const s = setup();
  s.count = 0;
  const run = s.options.exec;
  s.options.exec = (file, args, options) => {
    if (args[2] === "link") {
      s.count = 2;
      throw new Error();
    }
    return run(file, args, options);
  };
  expect(await s.call("recover")).toBe(1);
  expect(s.events).toContainEqual(
    expect.objectContaining({ operation: "withdraw", result: "failed" }),
  );
});
test("withdraws after Keepalived stops during promotion", async () => {
  const s = setup();
  const run = s.options.exec;
  let stopped = false;
  s.options.repair = async () => {
    stopped = true;
    return 0;
  };
  s.options.exec = (file, args, options) => {
    if (stopped && args.includes("keepalived.service")) throw new Error();
    return run(file, args, options);
  };
  expect(await s.call("recover")).toBe(1);
  expect(s.calls.flat()).toContain("-t");
});
