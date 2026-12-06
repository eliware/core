import { expect, test } from "@jest/globals";
import isPrivateIpv4 from "../../../../../../src/backend/config/public/address/special-ipv4/private.mjs";

test.each([
  [[10, 0, 0, 1], true],
  [[11, 0, 0, 1], false],
  [[100, 64, 0, 1], true],
  [[100, 127, 0, 1], true],
  [[100, 128, 0, 1], false],
  [[169, 254, 0, 1], true],
  [[169, 253, 0, 1], false],
  [[172, 16, 0, 1], true],
  [[172, 31, 0, 1], true],
  [[172, 32, 0, 1], false],
  [[192, 168, 0, 1], true],
  [[192, 167, 0, 1], false],
])("classifies private IPv4 ranges %j", (octets, expected) => {
  expect(isPrivateIpv4(octets)).toBe(expected);
});
