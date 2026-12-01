import { expect, test } from "@jest/globals";
import isAllowedPublicHostname from "../../../../../src/backend/config/public/hostname/policy.mjs";

test("rejects special names and invalid labels", () => {
  expect(isAllowedPublicHostname("localhost")).toBe(false);
  expect(isAllowedPublicHostname("invalid_label.example.com")).toBe(false);
});

test("accepts valid public hostname labels", () => {
  expect(isAllowedPublicHostname("router.example.com")).toBe(true);
});
