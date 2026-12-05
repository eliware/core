import { expect, test } from "@jest/globals";
import isPublicIpv6 from "../../../../../src/backend/config/public/address/ipv6.mjs";

test.each([
  ["::ffff:8.8.8.8", true],
  ["::ffff:192.168.1.1", false],
  ["::ffff:0808:0808", true],
  ["2001:4860:4860::8888", true],
])("classifies mapped IPv4 address %s", (address, expected) => {
  expect(isPublicIpv6(address)).toBe(expected);
});
