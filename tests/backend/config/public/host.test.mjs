import { expect, jest, test } from "@jest/globals";

const isPublicAddress = jest.fn();
jest.unstable_mockModule("../../../../src/backend/config/public/address.mjs", () => ({
  default: isPublicAddress,
}));
const { default: isPublicHost } = await import("../../../../src/backend/config/public/host.mjs");

test.each([
  "localhost",
  "router.localhost",
  "router.local",
  "router.internal",
  "router.lan",
  "router.example",
  "host.invalid",
  "router.test",
  "hidden.onion",
  "service.arpa",
  "router",
  "::invalid",
])("rejects non-public hostname %s", (host) => {
  expect(isPublicHost(host)).toBe(false);
});

test("accepts a public hostname", () => {
  expect(isPublicHost("router.example.com")).toBe(true);
});

test("normalizes bracketed host addresses and delegates address policy", () => {
  isPublicAddress.mockClear();
  isPublicAddress.mockReturnValueOnce(true).mockReturnValueOnce(false);
  expect(isPublicHost("[8.8.8.8]")).toBe(true);
  expect(isPublicAddress).toHaveBeenNthCalledWith(1, "8.8.8.8");
  expect(isPublicHost("10.0.0.1")).toBe(false);
  expect(isPublicAddress).toHaveBeenNthCalledWith(2, "10.0.0.1");
});
