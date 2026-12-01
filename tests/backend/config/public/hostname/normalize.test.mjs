import { expect, test } from "@jest/globals";
import normalizePublicHost from "../../../../../src/backend/config/public/hostname/normalize.mjs";

test.each([
  ["[2001:DB8::1]", "2001:db8::1"],
  ["Router.Example.COM", "router.example.com"],
  ["Router.Example.COM.", "router.example.com"],
  ["router.example.com", "router.example.com"],
])("normalizes %s to %s", (input, expected) => {
  expect(normalizePublicHost(input)).toBe(expected);
});
