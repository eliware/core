import { expect, test, jest } from "@jest/globals";

import fixture from "../../test-fixtures/credentials.mjs";
const { fs, records } = fixture();
jest.unstable_mockModule("node:fs", () => fs);
const { default: policy } = await import("../../src/access/policy.mjs");
test("requires a private policy", () => {
  expect(() => policy()).toThrow();
  records.set("/etc/eliware/core/cli-access.json", '{"tokens":[]}');
  expect(policy()).toEqual({ tokens: [] });
});
