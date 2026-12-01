import { expect, test } from "@jest/globals";
import validateHostnameLabels from "../../../../../src/backend/config/public/hostname/labels.mjs";

test.each(["example.com", "router-1.example.com"])("accepts valid labels in %s", (hostname) => {
  expect(validateHostnameLabels(hostname)).toBe(true);
});

test.each([
  "router",
  "::invalid",
  "bad host.example.com",
  "bad_label.example.com",
  "-bad.example.com",
  "bad-.example.com",
  `${"a".repeat(64)}.example.com`,
  `${"a".repeat(250)}.com`,
])("rejects invalid labels in %s", (hostname) => {
  expect(validateHostnameLabels(hostname)).toBe(false);
});
