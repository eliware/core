import { expect, test } from "@jest/globals";
import removeDnsZoneComment from "../../../../../../../src/backend/metrics/collect/services/dns/zone/comment.mjs";

test("removes comments outside quoted values", () => {
  expect(removeDnsZoneComment('www IN TXT "semi;colon" ; trailing comment')).toBe(
    'www IN TXT "semi;colon" ',
  );
});

test("preserves escaped quotes and semicolons inside quoted values", () => {
  expect(removeDnsZoneComment('www IN TXT "escaped \\"; still quoted" ; comment')).toBe(
    'www IN TXT "escaped \\"; still quoted" ',
  );
});

test("returns lines that have no comments", () => {
  expect(removeDnsZoneComment("@ IN A 192.0.2.1")).toBe("@ IN A 192.0.2.1");
});
