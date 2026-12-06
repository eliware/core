import { expect, test } from "@jest/globals";
import validateSoaTarget from "../../../../../../src/preflight/network/dns/records/targets/soa.mjs";

test("accepts valid SOA names and timers", () => {
  expect(validateSoaTarget("SOA", ["ns.test.", "host.test.", "1", "2", "3", "4", "5"])).toBe(null);
});

test("rejects malformed SOA target fields", () => {
  expect(validateSoaTarget("SOA", ["bad/name", "host.test.", "1", "2", "3", "4", "5"])).toBe(
    "SOA record needs valid names and five numeric timers",
  );
  expect(validateSoaTarget("SOA", ["ns.test.", "host.test.", "1", "2"])).not.toBeNull();
});
