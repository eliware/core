import { expect, test } from "@jest/globals";
import getMappedIpv4Policy from "../../../../../src/backend/config/public/address/mapped-policy.mjs";

test.each([
  ["::ffff:8.8.8.8", true],
  ["::ffff:10.0.0.1", false],
  ["2001:4860:4860::8888", null],
])("applies mapped IPv4 policy to %s", (host, expected) => {
  expect(getMappedIpv4Policy(host)).toBe(expected);
});
