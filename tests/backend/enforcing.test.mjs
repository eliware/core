import { expect, jest, test } from "@jest/globals";
jest.unstable_mockModule("node:fs", () => ({ readFileSync: () => "1" }));
const { default: enforce } = await import("../../src/backend/enforcing.mjs");
test("requires enforcing SELinux and fails closed on unavailable policy", () => {
  expect(enforce("deploy")).toBeUndefined();
  expect(enforce("deploy", () => "1\n")).toBeUndefined();
  expect(() => enforce("deploy", () => "0")).toThrow("enforcing");
  expect(() =>
    enforce("deploy", () => {
      throw new Error("private");
    }),
  ).toThrow("enforcing");
});
