import { expect, test } from "@jest/globals";
import validateVirtualAddress from "../../../../src/pair/keepalived/address/validation.mjs";

test("validates tokenized address and option policy", () => {
  expect(validateVirtualAddress(["192.0.2.1/24", "dev", "enX0", "notrack"])).toEqual({
    address: "192.0.2.1/24",
    validAddress: true,
    invalidOptions: false,
  });
  expect(validateVirtualAddress(["192.0.2.1/24", "unknown"])).toEqual({
    address: "192.0.2.1/24",
    validAddress: true,
    invalidOptions: true,
  });
});

test("rejects empty or unusable address tokens", () => {
  expect(validateVirtualAddress([])).toEqual({
    address: null,
    validAddress: false,
    invalidOptions: false,
  });
  expect(validateVirtualAddress(["invalid-address"])).toEqual({
    address: "invalid-address",
    validAddress: false,
    invalidOptions: false,
  });
});
