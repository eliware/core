import { expect, test } from "@jest/globals";
import isPublicHost from "../../../../src/backend/config/public/host.mjs";

test("applies hostname policy to normalized host names", () => {
  expect(isPublicHost("router.example.com")).toBe(true);
  expect(isPublicHost("router.local")).toBe(false);
});
