import { expect, test } from "@jest/globals";
import validateSubnets from "../../../src/preflight/kea/subnets.mjs";

test("accepts valid IPv4 and IPv6 subnet declarations", () => {
  expect(validateSubnets([{ id: 1, subnet: "10.0.0.0/24" }], "4")).toEqual([]);
  expect(validateSubnets([{ id: 1, subnet: "2001:db8::/64" }], "6")).toEqual([]);
});

test("rejects duplicate IDs, invalid prefixes, and malformed pool lists", () => {
  const errors = validateSubnets(
    [
      { id: 0, subnet: "bad/99", pools: [{ pool: "10.0.0.1/32" }] },
      { id: 0, subnet: "10.0.0.0/24", pools: {} },
      { id: 3, subnet: "10.0.1.0/24", pools: [{ pool: 42 }] },
      { id: 4 },
    ],
    "4",
  );
  expect(errors).toContain("subnet4 IDs must be unique positive integers");
  expect(errors).toContain("subnet4 has an invalid network prefix");
  expect(errors).toContain("subnet4 pools must be an array");
  expect(errors).toContain("subnet4 pool must define a start and end address");
});

test("rejects address families and network masks that do not match", () => {
  expect(validateSubnets([{ id: 1, subnet: "2001:db8::/129" }], "6")).toContain(
    "subnet6 has an invalid network prefix",
  );
  expect(validateSubnets([{ id: 1, subnet: "10.0.0.0/24/extra" }], "4")).toContain(
    "subnet4 has an invalid network prefix",
  );
});

test("rejects empty and nondecimal subnet prefixes", () => {
  for (const subnet of ["192.0.2.0/", "192.0.2.0/0x18", "192.0.2.0/24/"])
    expect(validateSubnets([{ id: 1, subnet }], "4")).toContain(
      "subnet4 has an invalid network prefix",
    );
});

test("reports malformed subnet and pool objects", () => {
  const errors = validateSubnets(
    [null, [], "bad", { id: 1, subnet: "192.0.2.0/24", pools: [null] }],
    "4",
  );
  expect(errors).toContain("subnet4 must be an object");
  expect(errors).toContain("subnet4 pool must define a start and end address");
});
