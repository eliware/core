import { expect, test, jest } from "@jest/globals";

import fixture from "../../test-fixtures/credentials.mjs";
const { fs, records } = fixture();
jest.unstable_mockModule("node:fs", () => fs);
const { default: policy } = await import("../../src/wan/policy.mjs");
test("requires a private policy and explicit repair permissions", () => {
  const path = "/etc/NetworkManager/core-wan.json";
  const value = { device: "wan0", gateway: "192.0.2.1", metric: 10 };
  const read = (extra) => {
    records.set(path, JSON.stringify({ ...value, ...extra }));
    return policy();
  };
  expect(read({})).toEqual({ ...value, repairMissing: false, repairFrom: [] });
  expect(read({ repairMissing: true, repairFrom: ["192.0.2.4"] }).repairMissing).toBe(true);
  for (const extra of [
    { gateway: "bad" },
    { device: "../wan" },
    { metric: 0 },
    { repairMissing: 1 },
    { repairFrom: ["bad"] },
    { other: "ignored" },
  ])
    expect(() => read(extra)).toThrow();
});
