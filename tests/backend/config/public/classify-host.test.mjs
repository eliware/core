import { expect, jest, test } from "@jest/globals";

const isPublicAddress = jest.fn();
jest.unstable_mockModule("../../../../src/backend/config/public/address/classify.mjs", () => ({
  default: isPublicAddress,
}));
const { default: classifyPublicHost } =
  await import("../../../../src/backend/config/public/classify-host.mjs");

test("normalizes bracketed host addresses and delegates address policy", () => {
  isPublicAddress.mockReturnValueOnce(true).mockReturnValueOnce(false);
  expect(classifyPublicHost("[8.8.8.8]")).toBe(true);
  expect(isPublicAddress).toHaveBeenNthCalledWith(1, "8.8.8.8");
  expect(classifyPublicHost("10.0.0.1")).toBe(false);
  expect(isPublicAddress).toHaveBeenNthCalledWith(2, "10.0.0.1");
});
