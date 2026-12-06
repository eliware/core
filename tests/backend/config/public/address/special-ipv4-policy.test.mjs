import { expect, test } from "@jest/globals";
import isSpecialPurposeIpv4 from "../../../../../src/backend/config/public/address/special-ipv4-policy.mjs";

test.each([
  [[8, 8, 8, 8], false],
  [[203, 0, 113, 1], true],
])("composes IPv4 range policies for %j", (octets, expected) => {
  expect(isSpecialPurposeIpv4(octets)).toBe(expected);
});
