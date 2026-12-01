import { expect, test } from "@jest/globals";
import validateVirtualAddressOptions from "../../../../src/pair/keepalived/address/validate-options.mjs";

test("accepts a usable address with supported options", () => {
  expect(validateVirtualAddressOptions("192.0.2.1/24 dev enX0 label vip0 notrack")).toEqual({
    address: "192.0.2.1/24",
    validAddress: true,
    invalidOptions: false,
  });
});

test("rejects an unusable address and unknown options", () => {
  expect(validateVirtualAddressOptions("invalid-address")).toEqual({
    address: "invalid-address",
    validAddress: false,
    invalidOptions: false,
  });
  expect(validateVirtualAddressOptions("192.0.2.1/24 unknown").invalidOptions).toBe(true);
});

test("reports missing values for address options", () => {
  expect(validateVirtualAddressOptions("192.0.2.1/24 dev").invalidOptions).toBe(true);
});
