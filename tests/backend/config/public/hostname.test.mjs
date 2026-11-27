import { expect, test } from "@jest/globals";
import isPublicHostname from "../../../../src/backend/config/public/hostname.mjs";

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
  "::invalid",
  "router",
])("rejects non-public hostname %s", (host) => {
  expect(isPublicHostname(host)).toBe(false);
});

test("accepts a public hostname", () => {
  expect(isPublicHostname("router.example.com")).toBe(true);
});
