import { expect, test } from "@jest/globals";
import isSpecialPurposeIpv4 from "../../../../../src/backend/config/public/address/special-ipv4-policy.mjs";

test.each([
  [[0, 1, 2, 3], true],
  [[10, 0, 0, 1], true],
  [[100, 64, 0, 1], true],
  [[169, 254, 0, 1], true],
  [[172, 31, 0, 1], true],
  [[192, 0, 0, 8], true],
  [[192, 0, 0, 9], false],
  [[192, 0, 2, 1], true],
  [[198, 51, 100, 1], true],
  [[203, 0, 113, 1], true],
  [[224, 0, 0, 1], true],
  [[8, 8, 8, 8], false],
])("classifies special-purpose IPv4 octets %j", (octets, expected) => {
  expect(isSpecialPurposeIpv4(octets)).toBe(expected);
});
