import { expect, jest, test } from "@jest/globals";

const collectVrrp = jest.fn();
jest.unstable_mockModule("../../../../../src/backend/metrics/collect/vrrp.mjs", () => ({
  default: collectVrrp,
}));
const { default: collectRouterVrrp } =
  await import("../../../../../src/backend/metrics/collect/router/vrrp.mjs");

test("passes the shared command runner and dependencies to VRRP collection", () => {
  const metric = { type: "vrrp" };
  const run = jest.fn();
  const dependencies = { run, timeoutMs: 2500, readFile: jest.fn() };
  collectRouterVrrp(metric, dependencies);
  expect(collectVrrp).toHaveBeenCalledWith(metric, { ...dependencies });
});

test("uses shared command runner defaults", () => {
  collectRouterVrrp({ type: "vrrp" });
  expect(collectVrrp.mock.calls.at(-1)[1]).toMatchObject({
    run: expect.any(Function),
    timeoutMs: 10_000,
  });
});
