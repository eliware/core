import { expect, test } from "@jest/globals";
import isSystemManagedNamedInclude from "../../../../src/preflight/structured/named/managed-includes.mjs";

test.each(["/etc/crypto-policies/back-ends/bind.config", "/etc/named.root.key"])(
  "recognizes system-managed BIND include %s",
  (reference) => expect(isSystemManagedNamedInclude(reference)).toBe(true),
);

test("does not classify repository paths as system-managed", () => {
  expect(isSystemManagedNamedInclude("/etc/custom.conf")).toBe(false);
});
