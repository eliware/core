import { expect, test } from "@jest/globals";
import summarizeVrrpSnapshot from "../../../../../src/backend/metrics/collect/vrrp/summary.mjs";

test("summarizes an acquired VRRP snapshot", () => {
  expect(summarizeVrrpSnapshot({ v1: [] })).toEqual({
    totals: { instances: 0, master: 0, backup: 0, fault: 0 },
    instances: [],
  });
});
