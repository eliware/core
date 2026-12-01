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
])("rejects non-public hostname %s", (host) => {
  expect(isPublicHostname(host)).toBe(false);
});

test("accepts a public hostname", () => {
  expect(isPublicHostname("router.example.com")).toBe(true);
  expect(isPublicHostname("router.example.com.")).toBe(true);
  expect(isPublicHostname("Router.Example.COM")).toBe(true);
  expect(isPublicHostname("router.local")).toBe(false);
});

test.each(["bad_label.example.com", "-bad.example.com", "bad-.example.com", "bad..example.com"])(
  "rejects invalid public hostname labels in %s",
  (host) => expect(isPublicHostname(host)).toBe(false),
);
