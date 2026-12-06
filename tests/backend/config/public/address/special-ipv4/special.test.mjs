import { expect, test } from "@jest/globals";
import isSpecialIpv4 from "../../../../../../src/backend/config/public/address/special-ipv4/special.mjs";

test.each([
  [[192, 0, 0, 8], true],
  [[192, 0, 0, 9], false],
  [[192, 0, 0, 10], false],
  [[192, 0, 1, 8], false],
  [[192, 0, 2, 1], false],
  [[192, 88, 99, 1], true],
  [[192, 88, 98, 1], false],
  [[198, 18, 0, 1], true],
  [[198, 19, 0, 1], true],
  [[198, 17, 0, 1], false],
])("classifies special IPv4 ranges %j", (octets, expected) => {
  expect(isSpecialIpv4(octets)).toBe(expected);
});
