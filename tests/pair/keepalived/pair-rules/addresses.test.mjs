import { expect, test } from "@jest/globals";
import validateAddresses from "../../../../src/pair/keepalived/pair-rules/addresses.mjs";

test("checks local address validity and matching VRIDs and virtual addresses", () => {
  const first = { id: "169", body: "virtual_ipaddress { 192.0.2.1/24 }" };
  const second = { id: "169", body: "virtual_ipaddress { 192.0.2.1/24 }" };
  expect(validateAddresses("VI", first, second)).toEqual([]);
  expect(validateAddresses("VI", first, undefined)).toEqual([]);
  expect(validateAddresses("VI", first, { ...second, id: "170" })).toContain(
    "Keepalived VI must use matching VRIDs and virtual addresses.",
  );
  expect(
    validateAddresses("VI", { id: "169", body: "virtual_ipaddress { bad }" }, second),
  ).toContain("Keepalived VI has an invalid virtual address.");
  expect(
    validateAddresses("VI", first, { id: "169", body: "virtual_ipaddress { bad }" }),
  ).toContain("Keepalived VI has an invalid virtual address.");
});
