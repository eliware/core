import { expect, test } from "@jest/globals";
import validateHostnameLabels from "../../../../src/backend/config/public/hostname-labels.mjs";

test.each(["example.com", "router-1.example.com", "router.example.com."])(
  "accepts valid hostname labels in %s",
  (hostname) => expect(validateHostnameLabels(hostname.replace(/\.$/u, ""))).toBe(true),
);

test.each([
  "localhost",
  "router",
  "::invalid",
  "bad host.example.com",
  "bad_label.example.com",
  "-bad.example.com",
  "bad-.example.com",
  "bad..example.com",
  `${"a".repeat(64)}.example.com`,
])("rejects invalid hostname labels in %s", (hostname) =>
  expect(validateHostnameLabels(hostname)).toBe(false),
);
