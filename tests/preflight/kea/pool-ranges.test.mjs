import { expect, test } from "@jest/globals";
import isPoolWithinSubnet from "../../../src/preflight/kea/pool-ranges.mjs";

test.each([
  ["10.0.0.2 - 10.0.0.9", "4", "10.0.0.0/24"],
  ["10.0.0.128/25", "4", "10.0.0.0/24"],
  ["2001:db8::/80", "6", "2001:db8::/64"],
  ["::1/128", "6", "::/0"],
  ["::ffff:192.0.2.1 - ::ffff:192.0.2.9", "6", "::ffff:192.0.2.0/120"],
  ["2001:db8:0:0:0:0:0:1/128", "6", "2001:db8:0:0:0:0:0:1/128"],
])("accepts pool %s within %s", (pool, version, subnet) => {
  expect(isPoolWithinSubnet(pool, version, subnet)).toBe(true);
});

test.each([
  ["bad", "4", "10.0.0.0/24"],
  ["10.0.0.9 - 10.0.0.2", "4", "10.0.0.0/24"],
  ["10.0.1.1 - 10.0.1.9", "4", "10.0.0.0/24"],
  ["10.0.1.0/24", "4", "10.0.0.0/24"],
  ["2001:db8::/129", "6", "2001:db8::/64"],
  ["192.0.2.1 - 192.0.2.9", "6", "2001:db8::/64"],
])("rejects pool %s for subnet %s", (pool, version, subnet) => {
  expect(isPoolWithinSubnet(pool, version, subnet)).toBe(false);
});

test("rejects a pool when its subnet is missing", () => {
  expect(isPoolWithinSubnet("10.0.0.1/32", "4", undefined)).toBe(false);
});

test("rejects malformed pool ranges and prefixes", () => {
  for (const pool of ["192.0.2.1 - 192.0.2.2 - 192.0.2.3", "192.0.2.1/", "192.0.2.1/24/"])
    expect(isPoolWithinSubnet(pool, "4", "192.0.2.0/24")).toBe(false);
  expect(isPoolWithinSubnet("192.0.2.1/32", "4", "192.0.2.0")).toBe(false);
});
