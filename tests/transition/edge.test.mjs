import { expect, test } from "@jest/globals";
import edge from "../../src/transition/edge.mjs";
function apply(settings = {}) {
  const prefix = "10.1.0.0/16",
    calls = [],
    failed = [];
  let up = settings.up ?? false,
    route = settings.route ?? false,
    checks = 0;
  const command = (file, ...args) => {
    calls.push(args.join(" "));
    if (args[2] === "link")
      return JSON.stringify(
        settings.absent
          ? []
          : [
              {
                ifname: "wg0",
                linkinfo: { info_kind: settings.kind ?? "wireguard" },
                flags: up ? ["UP"] : [],
              },
            ],
      );
    if (args[2] === "route")
      return JSON.stringify(
        settings.conflict ? [{ dev: "eth0" }] : route ? [{ dev: "wg0", dst: prefix }] : [],
      );
    if (args[0] === "link" && !settings.stuck) up = args.at(-1) === "up";
    if (args[2] === "add" && !settings.missing) route = true;
    if (args[2] === "del" && !settings.stale) route = false;
    if (args[0] === "start" && settings.auto) up = true;
    if (args[0] === "is-active" && settings.failure === args[1]) throw new Error();
  };
  const step = (key, fn) => {
    try {
      fn();
    } catch {
      failed.push(key);
    }
  };
  edge(prefix, settings.active ?? true, settings.changed ?? true, {
    command,
    step,
    owns: () => ++checks !== settings.loss,
  });
  return { up, route, failed, calls };
}
test("verifies the link even if systemd reports an active unit", () => {
  expect(apply()).toMatchObject({ up: true, route: true, failed: [] });
  expect(apply({ auto: true }).calls).not.toContain("link set dev wg0 up");
  expect(apply({ up: true, route: true, changed: false }).failed).toEqual([]);
  expect(apply({ failure: "conntrackd.service" })).toMatchObject({
    up: true,
    route: true,
    failed: ["conntrack"],
  });
  expect(apply({ failure: "wg-quick@wg0.service", up: true })).toMatchObject({
    up: true,
    failed: ["tunnel"],
  });
});
test("withdraws the scoped route and handles missing links", () => {
  expect(apply({ active: false, up: true, route: true })).toMatchObject({
    up: false,
    route: false,
    failed: [],
  });
  expect(apply({ active: false, absent: true, changed: false }).failed).toEqual([]);
  for (const settings of [{ stuck: true }, { stale: true }])
    expect(apply({ active: false, up: true, route: true, ...settings }).failed).toContain(
      "withdraw",
    );
});
test("rejects a conflict and reverses an incomplete promotion", () => {
  for (const settings of [
    { loss: 5 },
    { loss: 6 },
    { loss: 7 },
    { missing: true },
    { stuck: true },
    { conflict: true },
    { kind: "dummy" },
  ]) {
    expect(apply(settings)).toMatchObject({ up: false, route: false, failed: ["tunnel"] });
  }
  expect(apply({ loss: 1 }).failed).toContain("conntrack");
});
