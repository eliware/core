import { expect, test } from "@jest/globals";
import isPublicHost from "../../../../src/backend/config/public/host.mjs";

test("uses hostname policy for host names", () => {
  expect(isPublicHost("router.example.com")).toBe(true);
  expect(isPublicHost("Router.Example.COM.")).toBe(true);
  expect(isPublicHost("router.local")).toBe(false);
});
