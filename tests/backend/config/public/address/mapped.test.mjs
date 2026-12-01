import { expect, test } from "@jest/globals";
import convertMappedIpv4 from "../../../../../src/backend/config/public/address/mapped.mjs";

test.each([
  ["::ffff:192.168.1.1", "192.168.1.1"],
  ["::ffff:808:808", "8.8.8.8"],
])("converts mapped address %s", (address, expected) => {
  expect(convertMappedIpv4(address)).toBe(expected);
});

test("returns null for a regular IPv6 address", () => {
  expect(convertMappedIpv4("2001:4860:4860::8888")).toBeNull();
});
