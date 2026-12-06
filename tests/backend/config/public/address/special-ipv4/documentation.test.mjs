import { expect, test } from "@jest/globals";
import isDocumentationIpv4 from "../../../../../../src/backend/config/public/address/special-ipv4/documentation.mjs";

test.each([
  [[192, 0, 2, 1], true],
  [[192, 0, 3, 1], false],
  [[198, 51, 100, 1], true],
  [[198, 51, 99, 1], false],
  [[203, 0, 113, 1], true],
  [[203, 0, 112, 1], false],
])("classifies IPv4 documentation ranges %j", (octets, expected) => {
  expect(isDocumentationIpv4(octets)).toBe(expected);
});
