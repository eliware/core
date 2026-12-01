import { expect, test } from "@jest/globals";
import assertDnsZoneBalanced from "../../../../../../../../src/backend/metrics/collect/services/dns/zone/statement/balance.mjs";

test("accepts a balanced zone statement depth", () => {
  expect(assertDnsZoneBalanced(0)).toBeUndefined();
});

test("rejects an unbalanced zone statement depth", () => {
  expect(() => assertDnsZoneBalanced(1)).toThrow("Unbalanced parentheses in DNS zone file.");
});
