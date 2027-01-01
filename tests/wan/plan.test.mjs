import { expect, test } from "@jest/globals";
import plan from "../../src/wan/plan.mjs";
const policy = {
  device: "wan0",
  metric: 10,
  gateway: "192.0.2.1",
  repairMissing: true,
  repairFrom: ["192.0.2.4"],
};
const route = {
  dst: "default",
  dev: policy.device,
  gateway: policy.gateway,
  metric: 10,
  protocol: "static",
  flags: ["onlink"],
};
test("preserves healthy routes and lower priority alternatives", () => {
  expect(plan(policy, [route, { metric: 100, dev: "other" }])).toBe("healthy");
  expect(plan(policy, [])).toBe("add");
  expect(plan({ ...policy, repairMissing: false }, [])).toBe("missing");
  expect(plan(policy, [{ ...route, gateway: "192.0.2.4" }])).toBe("change");
});
test("rejects ambiguous, foreign and extended routes", () => {
  expect(plan(policy, [route, route])).toBe("conflict");
  for (const patch of [
    { metric: undefined },
    { metric: 1 },
    { gateway: "192.0.2.3" },
    { dev: "wg0" },
    { protocol: "dhcp" },
    { flags: ["linkdown"] },
    { flags: [] },
    { mtu: 1400 },
    { nexthops: [] },
  ])
    expect(plan(policy, [{ ...route, ...patch }])).toBe("conflict");
});
