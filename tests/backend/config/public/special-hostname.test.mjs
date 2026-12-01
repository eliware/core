import { expect, test } from "@jest/globals";
import isSpecialHostname from "../../../../src/backend/config/public/special-hostname.mjs";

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
])("identifies special-use hostname %s", (hostname) => {
  expect(isSpecialHostname(hostname)).toBe(true);
});

test("allows other hostname suffixes", () => {
  expect(isSpecialHostname("router.example.com")).toBe(false);
});
