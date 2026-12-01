import { expect, test } from "@jest/globals";
import isPublicAddress from "../../../../../src/backend/config/public/address/classify.mjs";

test("dispatches IPv4 and IPv6 addresses and identifies non-address hosts", () => {
  expect(isPublicAddress("8.8.8.8")).toBe(true);
  expect(isPublicAddress("2001:4860:4860::8888")).toBe(true);
  expect(isPublicAddress("router.example.com")).toBeUndefined();
});
