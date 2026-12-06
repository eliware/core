import { expect, test } from "@jest/globals";
import parseHaproxyRows from "../../../../src/backend/metrics/haproxy/rows.mjs";

test("parses HAProxy CSV headers and rows", () => {
  expect(parseHaproxyRows("# pxname,svname,status\nweb,node,UP\n")).toEqual([
    { pxname: "web", svname: "node", status: "UP" },
  ]);
});

test("parses quoted commas and escaped quotes in HAProxy CSV fields", () => {
  expect(parseHaproxyRows('# pxname,svname,status\nweb,"node, blue","UP ""ready"""\n')).toEqual([
    { pxname: "web", svname: "node, blue", status: 'UP "ready"' },
  ]);
});

test("rejects empty statistics", () => {
  expect(() => parseHaproxyRows("")).toThrow("HAProxy returned no statistics");
});
