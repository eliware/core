import { expect, test } from "@jest/globals";
import isReservedIpv4 from "../../../../../../src/backend/config/public/address/special-ipv4/reserved.mjs";

test.each([
  [[0, 1, 2, 3], true],
  [[127, 0, 0, 1], true],
  [[224, 0, 0, 1], true],
  [[223, 255, 255, 255], false],
])("classifies reserved IPv4 ranges %j", (octets, expected) => {
  expect(isReservedIpv4(octets)).toBe(expected);
});
