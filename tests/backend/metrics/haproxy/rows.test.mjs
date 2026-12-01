import { expect, test } from "@jest/globals";
import parseHaproxyRows from "../../../../src/backend/metrics/haproxy/rows.mjs";

test("parses HAProxy CSV headers and rows", () => {
  expect(parseHaproxyRows("# pxname,svname,status\nweb,node,UP\n")).toEqual([
    { pxname: "web", svname: "node", status: "UP" },
  ]);
});

test("rejects empty statistics", () => {
  expect(() => parseHaproxyRows("")).toThrow("HAProxy returned no statistics");
});
