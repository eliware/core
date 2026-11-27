import { expect, test } from "@jest/globals";
import resolveNamedReference from "../../../../src/preflight/structured/named/path.mjs";

test.each([
  ["file", "/eliware/router/var/named/example.zone", "var/named/example.zone"],
  ["include", "/etc/named/custom.conf", "etc/named/custom.conf"],
  ["include", "/var/named/custom.zone", "var/named/custom.zone"],
  ["include", "/scripts/check.sh", "scripts/check.sh"],
  ["file", "zones/example.zone", "var/named/zones/example.zone"],
  ["include", "./named.local", "etc/named.local"],
  ["file", "named.local", undefined],
  ["file", "/opt/named.conf", undefined],
])("resolves %s reference %s", (directive, reference, expected) => {
  expect(resolveNamedReference(directive, reference)).toBe(expected);
});
