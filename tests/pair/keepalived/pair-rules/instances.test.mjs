import { expect, test } from "@jest/globals";
import validateInstanceSet from "../../../../src/pair/keepalived/pair-rules/instances.mjs";

test("checks that both routers have the same number of instances", () => {
  expect(validateInstanceSet(new Map([["VI", {}]]), new Map([["VI", {}]]))).toEqual([]);
  expect(validateInstanceSet(new Map([["VI", {}]]), new Map())).toEqual([
    "Keepalived VRRP instance sets must match.",
  ]);
});
