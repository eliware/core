import { expect, jest, test } from "@jest/globals";

const classifyHostPolicy = jest.fn();
jest.unstable_mockModule("../../../../src/backend/config/public/host-classifier.mjs", () => ({
  default: classifyHostPolicy,
}));
const { default: classifyPublicHost } =
  await import("../../../../src/backend/config/public/classify-host.mjs");

test("normalizes bracketed host addresses and delegates address policy", () => {
  classifyHostPolicy.mockReturnValueOnce(true).mockReturnValueOnce(false);
  expect(classifyPublicHost("[8.8.8.8]")).toBe(true);
  expect(classifyHostPolicy).toHaveBeenNthCalledWith(1, "8.8.8.8");
  expect(classifyPublicHost("10.0.0.1")).toBe(false);
  expect(classifyHostPolicy).toHaveBeenNthCalledWith(2, "10.0.0.1");
});

test("normalizes hostnames before applying host policy", () => {
  classifyHostPolicy.mockReturnValueOnce(true);
  expect(classifyPublicHost("Router.Example.COM.")).toBe(true);
  expect(classifyHostPolicy).toHaveBeenLastCalledWith("router.example.com");
});
